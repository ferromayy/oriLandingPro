import { META_PIXEL_ID } from "@/components/site/meta-pixel-snippet";
import type { MetaCommercePayload } from "@/lib/site/meta-events";
import { hashMetaPhone } from "@/lib/meta/phone";
import type { MetaRequestContext } from "@/lib/meta/request-context";

const GRAPH_VERSION = "v21.0";

export type MetaCapiEventName =
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase";

export type MetaCapiUserData = MetaRequestContext & {
  phone?: string | null;
};

export type MetaCapiCustomData = MetaCommercePayload & {
  order_id?: string;
};

export type SendMetaCapiResult =
  | { ok: true; skipped: false }
  | { ok: true; skipped: true; reason: string }
  | { ok: false; skipped: false; message: string };

function capiAccessToken(): string | null {
  const token = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  return token || null;
}

export function hasMetaCapiToken(): boolean {
  return Boolean(capiAccessToken());
}

function userDataPayload(user: MetaCapiUserData): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (user.clientIp) data.client_ip_address = user.clientIp;
  if (user.userAgent) data.client_user_agent = user.userAgent;
  if (user.fbp) data.fbp = user.fbp;
  if (user.fbc) data.fbc = user.fbc;
  const phoneHash = hashMetaPhone(user.phone);
  if (phoneHash) data.ph = [phoneHash];
  return data;
}

export async function sendMetaCapiEvent(input: {
  eventName: MetaCapiEventName;
  eventId: string;
  eventTime?: number;
  user: MetaCapiUserData;
  customData: MetaCapiCustomData;
}): Promise<SendMetaCapiResult> {
  const token = capiAccessToken();
  if (!token) {
    return { ok: true, skipped: true, reason: "missing_token" };
  }

  const eventTime = input.eventTime ?? Math.floor(Date.now() / 1000);
  const body: Record<string, unknown> = {
    data: [
      {
        event_name: input.eventName,
        event_time: eventTime,
        event_id: input.eventId,
        action_source: "website",
        event_source_url: input.user.eventSourceUrl ?? undefined,
        user_data: userDataPayload(input.user),
        custom_data: input.customData,
      },
    ],
  };

  const testCode = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
  if (testCode) body.test_event_code = testCode;

  try {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    const payload = (await response.json().catch(() => null)) as
      | { error?: { message?: string } }
      | null;

    if (!response.ok) {
      return {
        ok: false,
        skipped: false,
        message: payload?.error?.message ?? `Meta respondió ${response.status}`,
      };
    }

    return { ok: true, skipped: false };
  } catch (err) {
    return {
      ok: false,
      skipped: false,
      message: err instanceof Error ? err.message : "No se pudo enviar el evento a Meta",
    };
  }
}

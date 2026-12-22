import { NextResponse } from "next/server";
import { z } from "zod";
import { sendMetaCapiEvent } from "@/lib/meta/capi";
import { readMetaRequestContext } from "@/lib/meta/request-context";
import { META_CURRENCY } from "@/lib/site/meta-events";

const contentSchema = z.object({
  id: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
});

const payloadSchema = z.object({
  value: z.coerce.number().min(0),
  currency: z.literal(META_CURRENCY),
  content_type: z.literal("product"),
  content_ids: z.array(z.string().min(1)).min(1),
  contents: z.array(contentSchema).min(1),
  num_items: z.coerce.number().int().min(1),
  content_name: z.string().min(1).optional(),
});

const eventSchema = z.object({
  event_name: z.enum(["ViewContent", "AddToCart"]),
  event_id: z.string().min(1).max(100),
  event_source_url: z.string().url().optional(),
  custom_data: payloadSchema,
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "JSON inválido" }, { status: 400 });
  }

  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Evento inválido" }, { status: 400 });
  }

  const context = readMetaRequestContext(
    request,
    parsed.data.event_source_url,
  );

  const result = await sendMetaCapiEvent({
    eventName: parsed.data.event_name,
    eventId: parsed.data.event_id,
    user: context,
    customData: parsed.data.custom_data,
  });

  if (!result.ok) {
    console.error("Meta CAPI:", result.message);
    return NextResponse.json({ ok: false, message: result.message }, { status: 502 });
  }

  return NextResponse.json({ ok: true, skipped: result.skipped });
}

import { createAdminClient } from "@/lib/supabase/admin";
import { sendMetaCapiEvent } from "@/lib/meta/capi";
import {
  cartLinesFromOrderItems,
  coffeeSlugById,
  contentsFromOrderItems,
} from "@/lib/meta/catalog";
import type { MetaRequestContext } from "@/lib/meta/request-context";
import { buildInitiateCheckoutPayload } from "@/lib/site/meta-events";
import { formatOrderCode } from "@/lib/orders/types";
import type { CustomerOrder } from "@/lib/orders/types";
import { META_CURRENCY } from "@/lib/site/meta-events";

function isMissingMetaColumn(error: { message?: string } | null): boolean {
  const message = error?.message?.toLowerCase() ?? "";
  return (
    message.includes("meta_") ||
    message.includes("customer_phone") ||
    message.includes("schema cache")
  );
}

export async function persistOrderMetaTracking(
  order: CustomerOrder,
  context: MetaRequestContext,
): Promise<void> {
  if (order.source === "staff") return;

  const supabase = createAdminClient();
  const eventId = formatOrderCode(order.order_code);
  const { error } = await supabase
    .from("customer_orders")
    .update({
      meta_event_id: eventId,
      meta_fbp: context.fbp,
      meta_fbc: context.fbc,
      meta_client_ip: context.clientIp,
      meta_user_agent: context.userAgent,
      meta_event_source_url: context.eventSourceUrl,
    })
    .eq("id", order.id);

  if (error && !isMissingMetaColumn(error)) {
    console.error("persistOrderMetaTracking:", error.message);
  }
}

export async function sendOrderInitiateCheckout(
  order: CustomerOrder,
  context: MetaRequestContext,
): Promise<void> {
  if (order.source === "staff") return;

  const lines = await cartLinesFromOrderItems(order.items);
  const result = await sendMetaCapiEvent({
    eventName: "InitiateCheckout",
    eventId: formatOrderCode(order.order_code),
    user: context,
    customData: buildInitiateCheckoutPayload(lines, order.total),
  });

  if (!result.ok) {
    console.error("InitiateCheckout CAPI:", result.message);
  }
}

export async function sendOrderPurchaseIfNeeded(
  order: CustomerOrder,
): Promise<CustomerOrder> {
  if (order.source === "staff") return order;
  if (order.status !== "completed") return order;
  if (order.meta_purchase_sent_at) return order;

  const slugs = await coffeeSlugById(order.items.map((item) => item.coffee_id));
  const contents = contentsFromOrderItems(order.items, slugs);
  const eventId = formatOrderCode(order.order_code);

  const result = await sendMetaCapiEvent({
    eventName: "Purchase",
    eventId,
    user: {
      fbp: order.meta_fbp ?? null,
      fbc: order.meta_fbc ?? null,
      clientIp: order.meta_client_ip ?? null,
      userAgent: order.meta_user_agent ?? null,
      eventSourceUrl: order.meta_event_source_url ?? null,
      phone: order.customer_phone ?? null,
    },
    customData: {
      value: order.total,
      currency: META_CURRENCY,
      content_type: "product",
      content_ids: contents.map((item) => item.id),
      contents,
      num_items: contents.reduce((sum, item) => sum + item.quantity, 0),
      order_id: eventId,
    },
  });

  if (!result.ok) {
    console.error("Purchase CAPI:", result.message);
    return order;
  }

  if (result.skipped) return order;

  const supabase = createAdminClient();
  const sentAt = new Date().toISOString();
  const { data, error } = await supabase
    .from("customer_orders")
    .update({ meta_purchase_sent_at: sentAt })
    .eq("id", order.id)
    .is("meta_purchase_sent_at", null)
    .select("*")
    .maybeSingle();

  if (error) {
    console.error("meta_purchase_sent_at:", error.message);
    return { ...order, meta_purchase_sent_at: sentAt };
  }

  return data ? ({ ...order, ...(data as CustomerOrder) }) : order;
}

export async function updateOrderPhoneAdmin(
  orderId: string,
  phone: string,
): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("customer_orders")
    .update({ customer_phone: phone.trim() || null })
    .eq("id", orderId);

  if (error) throw new Error(error.message);
}

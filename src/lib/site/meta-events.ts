export const META_CURRENCY = "ARS" as const;

export type MetaContent = {
  id: string;
  quantity: number;
};

export type MetaCommercePayload = {
  value: number;
  currency: typeof META_CURRENCY;
  content_type: "product";
  content_ids: string[];
  contents: MetaContent[];
  num_items: number;
  content_name?: string;
};

export type MetaCartLine = {
  slug?: string | null;
  coffeeId: string;
  name: string;
  price: number;
  quantity: number;
};

/** ID de catálogo: el slug público del café. Si falta, el UUID interno. */
export function catalogContentId(
  slug: string | null | undefined,
  fallbackId: string,
): string {
  const trimmed = slug?.trim();
  return trimmed || fallbackId;
}

/** Meta lee mal el valor si llega como texto con separador de miles. */
export function metaMoneyValue(amount: number): number {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100) / 100;
}

export function aggregateContents(
  lines: Array<{ id: string; quantity: number }>,
): MetaContent[] {
  const quantities = new Map<string, number>();
  for (const line of lines) {
    const quantity = Math.max(0, Math.trunc(line.quantity));
    if (!line.id || quantity === 0) continue;
    quantities.set(line.id, (quantities.get(line.id) ?? 0) + quantity);
  }
  return [...quantities.entries()].map(([id, quantity]) => ({ id, quantity }));
}

function commercePayload(
  contents: MetaContent[],
  value: number,
  contentName?: string,
): MetaCommercePayload {
  const payload: MetaCommercePayload = {
    value: metaMoneyValue(value),
    currency: META_CURRENCY,
    content_type: "product",
    content_ids: contents.map((item) => item.id),
    contents,
    num_items: contents.reduce((sum, item) => sum + item.quantity, 0),
  };
  if (contentName) payload.content_name = contentName;
  return payload;
}

export function buildViewContentPayload(product: {
  slug: string;
  coffeeId: string;
  name: string;
  value: number;
}): MetaCommercePayload {
  const id = catalogContentId(product.slug, product.coffeeId);
  return commercePayload([{ id, quantity: 1 }], product.value, product.name);
}

export function buildAddToCartPayload(item: {
  slug: string;
  coffeeId: string;
  name: string;
  price: number;
  quantity: number;
}): MetaCommercePayload {
  const id = catalogContentId(item.slug, item.coffeeId);
  const quantity = Math.max(1, Math.trunc(item.quantity));
  return commercePayload(
    [{ id, quantity }],
    item.price * quantity,
    item.name,
  );
}

export function buildInitiateCheckoutPayload(
  items: MetaCartLine[],
  total: number,
): MetaCommercePayload {
  const contents = aggregateContents(
    items.map((item) => ({
      id: catalogContentId(item.slug, item.coffeeId),
      quantity: item.quantity,
    })),
  );
  return commercePayload(contents, total);
}

export function newMetaEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ori-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export function trackMetaPixelEvent(
  eventName: "ViewContent" | "AddToCart" | "InitiateCheckout",
  payload: MetaCommercePayload,
  eventId: string,
): void {
  if (typeof window === "undefined") return;
  window.fbq?.("track", eventName, payload, { eventID: eventId });
}

/** Mismo event_id en el navegador y en el servidor, para que Meta no duplique. */
export function reportMetaBrowserEvent(
  eventName: "ViewContent" | "AddToCart",
  payload: MetaCommercePayload,
  eventId: string,
): void {
  trackMetaPixelEvent(eventName, payload, eventId);
  if (typeof window === "undefined") return;

  void fetch("/api/meta/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event_name: eventName,
      event_id: eventId,
      event_source_url: window.location.href,
      custom_data: payload,
    }),
    keepalive: true,
  }).catch(() => {
    /* el píxel del navegador ya salió; el servidor no debe cortar la compra */
  });
}

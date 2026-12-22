import type { CoffeeSizeGrams } from "@/types/database";
import type { GrindOption } from "@/lib/coffees/product-content";

export type CustomerOrderItem = {
  coffee_id: string;
  name: string;
  codename: string | null;
  size_grams: CoffeeSizeGrams;
  grind: GrindOption;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export const ORDER_STATUSES = ["pending", "completed", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_SOURCES = ["whatsapp", "staff"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export type CustomerOrder = {
  id: string;
  /** Posición en la lista (1, 2, 3…). Se renumera al eliminar pedidos. */
  order_number: number;
  /** Código público fijo (1600, 1601…). No cambia al eliminar otros pedidos. */
  order_code: number;
  status: OrderStatus;
  /** whatsapp = web/cliente; staff = cargado por operario en admin. */
  source: OrderSource;
  items: CustomerOrderItem[];
  total: number;
  whatsapp_message: string;
  created_at: string;
  customer_phone?: string | null;
  meta_event_id?: string | null;
  meta_fbp?: string | null;
  meta_fbc?: string | null;
  meta_client_ip?: string | null;
  meta_user_agent?: string | null;
  meta_event_source_url?: string | null;
  meta_purchase_sent_at?: string | null;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  completed: "Finalizado",
  cancelled: "Cancelado",
};

export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  whatsapp: "WhatsApp",
  staff: "Operario",
};

/** Marcador en el mensaje cuando aún no existe la columna `source` en DB. */
export const STAFF_ORDER_MARKER = "[Cargado por operario Orí]";

export function withStaffOrderMarker(message: string): string {
  const trimmed = message.trimStart();
  if (trimmed.includes(STAFF_ORDER_MARKER)) return message;
  return `${STAFF_ORDER_MARKER}\n\n${trimmed}`;
}

export function hasStaffOrderMarker(message: string | null | undefined): boolean {
  return Boolean(message?.includes(STAFF_ORDER_MARKER));
}

export function resolveOrderSource(
  source: OrderSource | string | null | undefined,
  whatsappMessage?: string | null,
): OrderSource {
  if (source === "staff" || hasStaffOrderMarker(whatsappMessage)) return "staff";
  return "whatsapp";
}

/** Primer código visible para clientes (WhatsApp, etc.). */
export const ORDER_CODE_START = 1600;

/** Fallback para filas creadas antes de la columna order_code. */
export function legacyOrderCodeFromNumber(orderNumber: number): number {
  return ORDER_CODE_START + orderNumber - 1;
}

export function formatOrderCode(orderCode: number): string {
  return String(orderCode);
}

import { createAdminClient } from "@/lib/supabase/admin";
import {
  aggregateContents,
  catalogContentId,
  type MetaCartLine,
} from "@/lib/site/meta-events";
import type { CustomerOrderItem } from "@/lib/orders/types";

export async function coffeeSlugById(
  coffeeIds: string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(coffeeIds.filter(Boolean))];
  const slugs = new Map<string, string>();
  if (unique.length === 0) return slugs;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("coffees")
    .select("id, slug")
    .in("id", unique);

  if (error) {
    console.error("coffeeSlugById:", error.message);
    return slugs;
  }

  for (const row of data ?? []) {
    if (row.id && row.slug) slugs.set(row.id, row.slug);
  }
  return slugs;
}

export async function cartLinesFromOrderItems(
  items: CustomerOrderItem[],
): Promise<MetaCartLine[]> {
  const slugs = await coffeeSlugById(items.map((item) => item.coffee_id));
  return items.map((item) => ({
    slug: slugs.get(item.coffee_id) ?? null,
    coffeeId: item.coffee_id,
    name: item.name,
    price: item.unit_price,
    quantity: item.quantity,
  }));
}

export function contentsFromOrderItems(
  items: CustomerOrderItem[],
  slugs: Map<string, string>,
) {
  return aggregateContents(
    items.map((item) => ({
      id: catalogContentId(slugs.get(item.coffee_id), item.coffee_id),
      quantity: item.quantity,
    })),
  );
}

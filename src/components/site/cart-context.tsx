"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Coffee } from "@/lib/coffees/types";
import type { CoffeeSizeGrams } from "@/types/database";
import type { GrindOption } from "@/lib/coffees/product-content";
import { getVariant } from "@/lib/coffees/helpers";
import {
  buildAddToCartPayload,
  newMetaEventId,
  reportMetaBrowserEvent,
} from "@/lib/site/meta-events";

export type CartItem = {
  coffeeId: string;
  slug: string;
  sizeGrams: CoffeeSizeGrams;
  grind: GrindOption;
  name: string;
  codename: string | null;
  price: number;
  quantity: number;
  imageUrl: string | null;
};

type AddItemParams = {
  coffee: Coffee;
  sizeGrams: CoffeeSizeGrams;
  imageUrl: string | null;
  quantity: number;
  grind: GrindOption;
};

type CartContextValue = {
  items: CartItem[];
  isOpen: boolean;
  total: number;
  count: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (params: AddItemParams) => void;
  removeItem: (coffeeId: string, sizeGrams: CoffeeSizeGrams, grind: GrindOption) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ori-cart-v4";

function itemKey(coffeeId: string, sizeGrams: number, grind: string) {
  return `${coffeeId}:${sizeGrams}:${grind}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration from localStorage
        setItems(
          parsed.map((item) => ({
            ...item,
            slug: item.slug?.trim() || "",
          })),
        );
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback(
    ({ coffee, sizeGrams, imageUrl, quantity, grind }: AddItemParams) => {
      const variant = getVariant(coffee, sizeGrams);
      if (!variant?.is_available || variant.price <= 0) return;

      setItems((prev) => {
        const key = itemKey(coffee.id, sizeGrams, grind);
        const existing = prev.find(
          (i) => itemKey(i.coffeeId, i.sizeGrams, i.grind) === key,
        );
        if (existing) {
          return prev.map((i) =>
            itemKey(i.coffeeId, i.sizeGrams, i.grind) === key
              ? { ...i, slug: i.slug || coffee.slug, quantity: i.quantity + quantity }
              : i,
          );
        }
        return [
          ...prev,
          {
            coffeeId: coffee.id,
            slug: coffee.slug,
            sizeGrams,
            grind,
            name: coffee.name,
            codename: coffee.codename?.trim() || null,
            price: variant.price,
            quantity,
            imageUrl,
          },
        ];
      });
      reportMetaBrowserEvent(
        "AddToCart",
        buildAddToCartPayload({
          slug: coffee.slug,
          coffeeId: coffee.id,
          name: coffee.name,
          price: variant.price,
          quantity,
        }),
        newMetaEventId(),
      );
      setIsOpen(true);
    },
    [],
  );

  const removeItem = useCallback(
    (coffeeId: string, sizeGrams: CoffeeSizeGrams, grind: GrindOption) => {
      setItems((prev) =>
        prev.filter(
          (i) =>
            !(
              i.coffeeId === coffeeId &&
              i.sizeGrams === sizeGrams &&
              i.grind === grind
            ),
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setItems([]), []);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items],
  );

  const count = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      total,
      count,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((v) => !v),
      addItem,
      removeItem,
      clearCart,
    }),
    [items, isOpen, total, count, addItem, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}

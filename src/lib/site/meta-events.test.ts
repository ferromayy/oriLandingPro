import { describe, expect, it } from "vitest";
import {
  META_CURRENCY,
  aggregateContents,
  buildAddToCartPayload,
  buildInitiateCheckoutPayload,
  buildViewContentPayload,
  catalogContentId,
  metaMoneyValue,
} from "@/lib/site/meta-events";

describe("metaMoneyValue", () => {
  it("deja el monto como número, sin separador de miles", () => {
    expect(metaMoneyValue(25000)).toBe(25000);
    expect(metaMoneyValue(25000.5)).toBe(25000.5);
    expect(typeof metaMoneyValue(25000)).toBe("number");
  });

  it("no manda un valor inválido", () => {
    expect(metaMoneyValue(Number.NaN)).toBe(0);
    expect(metaMoneyValue(-10)).toBe(0);
  });
});

describe("catalogContentId", () => {
  it("usa el slug del café", () => {
    expect(catalogContentId("mucilago", "uuid-1")).toBe("mucilago");
  });

  it("cae al id interno si no hay slug", () => {
    expect(catalogContentId("  ", "uuid-1")).toBe("uuid-1");
    expect(catalogContentId(null, "uuid-1")).toBe("uuid-1");
  });
});

describe("payloads de Meta", () => {
  it("arma ViewContent con el producto que se está viendo", () => {
    expect(
      buildViewContentPayload({
        slug: "mucilago",
        coffeeId: "uuid-1",
        name: "Mucílago",
        value: 18000,
      }),
    ).toEqual({
      value: 18000,
      currency: META_CURRENCY,
      content_type: "product",
      content_ids: ["mucilago"],
      contents: [{ id: "mucilago", quantity: 1 }],
      num_items: 1,
      content_name: "Mucílago",
    });
  });

  it("arma AddToCart con la cantidad agregada", () => {
    expect(
      buildAddToCartPayload({
        slug: "uganda",
        coffeeId: "uuid-2",
        name: "Uganda",
        price: 12000,
        quantity: 2,
      }),
    ).toMatchObject({
      value: 24000,
      currency: "ARS",
      content_ids: ["uganda"],
      contents: [{ id: "uganda", quantity: 2 }],
      num_items: 2,
    });
  });

  it("arma InitiateCheckout con el total del carrito y los productos juntos", () => {
    const payload = buildInitiateCheckoutPayload(
      [
        {
          slug: "mucilago",
          coffeeId: "uuid-1",
          name: "Mucílago",
          price: 18000,
          quantity: 2,
        },
        {
          slug: "mucilago",
          coffeeId: "uuid-1",
          name: "Mucílago",
          price: 32000,
          quantity: 1,
        },
        {
          slug: "uganda",
          coffeeId: "uuid-2",
          name: "Uganda",
          price: 12000,
          quantity: 1,
        },
      ],
      80000,
    );

    expect(payload.value).toBe(80000);
    expect(payload.currency).toBe("ARS");
    expect(payload.content_ids).toEqual(["mucilago", "uganda"]);
    expect(payload.contents).toEqual([
      { id: "mucilago", quantity: 3 },
      { id: "uganda", quantity: 1 },
    ]);
    expect(payload.num_items).toBe(4);
  });
});

describe("aggregateContents", () => {
  it("suma cantidades del mismo café", () => {
    expect(
      aggregateContents([
        { id: "mucilago", quantity: 2 },
        { id: "mucilago", quantity: 1 },
      ]),
    ).toEqual([{ id: "mucilago", quantity: 3 }]);
  });
});

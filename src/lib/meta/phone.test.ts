import { describe, expect, it } from "vitest";
import { hashMetaPhone, normalizeArgentinePhone } from "@/lib/meta/phone";

describe("normalizeArgentinePhone", () => {
  it("arma 54 + 9 + número", () => {
    expect(normalizeArgentinePhone("3513053755")).toBe("5493513053755");
    expect(normalizeArgentinePhone("+54 9 351 305-3755")).toBe("5493513053755");
    expect(normalizeArgentinePhone("0351 15 305-3755")).toBe("5493513053755");
    expect(normalizeArgentinePhone("5493513053755")).toBe("5493513053755");
  });

  it("rechaza un teléfono incompleto", () => {
    expect(normalizeArgentinePhone("")).toBeNull();
    expect(normalizeArgentinePhone("1234")).toBeNull();
  });
});

describe("hashMetaPhone", () => {
  it("devuelve SHA-256 en hex", () => {
    const hash = hashMetaPhone("3513053755");
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashMetaPhone("+54 9 351 305 3755")).toBe(hash);
  });
});

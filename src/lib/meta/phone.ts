import { createHash } from "node:crypto";

/** Deja solo dígitos. */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Normaliza un celular argentino para Meta:
 * código 54 + 9 + número, sin +, sin 0 y sin 15.
 * Ejemplo: 5493513053755
 */
export function normalizeArgentinePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = digitsOnly(raw);
  if (!digits) return null;

  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("54")) digits = digits.slice(2);
  digits = digits.replace(/^0+/, "");

  // 15 después del código de área: 351153053755 → 3513053755
  const withFifteen = digits.match(/^(\d{2,4})15(\d{6,8})$/);
  if (withFifteen) {
    digits = `${withFifteen[1]}${withFifteen[2]}`;
  }

  if (digits.startsWith("9")) digits = digits.slice(1);
  if (digits.length < 10 || digits.length > 11) return null;

  return `549${digits}`;
}

export function hashMetaPhone(raw: string | null | undefined): string | null {
  const normalized = normalizeArgentinePhone(raw);
  if (!normalized) return null;
  return createHash("sha256").update(normalized).digest("hex");
}

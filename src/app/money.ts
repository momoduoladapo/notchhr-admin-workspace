// Naira amounts are handled in whole kobo so totals never pick up floating-point errors.
// Salary totals use BigInt because annual amounts can exceed the safe integer range.

/** Parses "1,250,000", "₦1,250,000.50" or "1250000" into kobo. Empty, negative or over two decimals → null. */
export function parseKobo(input: string | number | null | undefined): bigint | null {
  if (input === null || input === undefined) return null;
  const text = String(input).replace(/[\s,₦]/g, "").replace(/^NGN/i, "");
  if (!text) return null;
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(text);
  if (!match) return null;
  return BigInt(match[1]) * 100n + BigInt((match[2] ?? "").padEnd(2, "0") || "0");
}

const group = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** ₦1,250,000.00 from kobo. */
export function formatKobo(kobo: bigint | number, withSymbol = true): string {
  const value = typeof kobo === "bigint" ? kobo : BigInt(Math.round(kobo));
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const text = `${group((absolute / 100n).toString())}.${(absolute % 100n).toString().padStart(2, "0")}`;
  return `${negative ? "-" : ""}${withSymbol ? "₦" : ""}${text}`;
}

/** Kobo as a plain input value, e.g. "1250000.5" → "1250000.50". */
export const koboToInput = (kobo: bigint | number) => formatKobo(kobo, false).replace(/,/g, "");

/** Kobo to naira as a number (for existing records that store naira). */
export const koboToNaira = (kobo: bigint | number) => Number(typeof kobo === "bigint" ? kobo : BigInt(Math.round(kobo))) / 100;

/** Naira (possibly with float noise) to kobo. */
export const nairaToKobo = (naira: number) => BigInt(Math.round(naira * 100));

/** Divides with rounding half up, for non-negative values. */
export const divideRounded = (value: bigint, divisor: bigint) => (value * 2n + divisor) / (divisor * 2n);

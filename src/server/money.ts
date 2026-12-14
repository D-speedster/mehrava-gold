/**
 * Money & number helpers. Internal currency is always integer TOMAN.
 * Ported from Mehrava_Gold_Helpers (wp-content/plugins/mehrava-live-gold).
 */

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Persian/Arabic digits → ASCII, strip thousands separators, Persian decimal mark → ".". */
export function normalizeNumber(input: string): string {
  let out = "";
  for (const ch of input.trim()) {
    const fa = FA_DIGITS.indexOf(ch);
    const ar = AR_DIGITS.indexOf(ch);
    if (fa >= 0) out += String(fa);
    else if (ar >= 0) out += String(ar);
    else if (ch === "٫") out += ".";
    else if (ch === "," || ch === "،" || ch === "٬" || ch === " ") continue;
    else out += ch;
  }
  return out;
}

/** Like PHP parse_float: returns null for non-numeric / non-finite input. */
export function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "object" && value !== null && "toString" in value) {
    // Prisma.Decimal and similar
    return parseNumber(String(value));
  }
  const str = normalizeNumber(String(value));
  if (str === "" || !/^-?\d*\.?\d+(e[+-]?\d+)?$/i.test(str)) return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

/**
 * Round a price to the nearest multiple of `roundTo`.
 * roundTo = 0 → round to integer; roundTo = 1 → unchanged (same as WP round_price).
 */
export function roundPrice(price: number, roundTo = 0): number {
  if (roundTo <= 1) return roundTo === 0 ? Math.round(price) : price;
  return Math.round(price / roundTo) * roundTo;
}

export const rialToToman = (rial: number): number => rial / 10;
export const tomanToRial = (toman: number): number => toman * 10;

export type ProviderUnit = "toman" | "rial" | "unknown";

/** Convert a provider value to toman. Returns null when the unit is not confirmed. */
export function providerValueToToman(value: number, unit: ProviderUnit): number | null {
  if (unit === "toman") return value;
  if (unit === "rial") return rialToToman(value);
  return null;
}

/** Minimum plausible 18k gold rate per gram, in toman (Mehrava_Gold_Helpers::validate_rate). */
export const MIN_GOLD_RATE = 100_000;
/** Minimum plausible coin rate, in toman (provider store_coin_rates). */
export const MIN_COIN_RATE = 1_000_000;

export function isValidGoldRate(rate: unknown): boolean {
  const r = parseNumber(rate);
  return r !== null && r >= MIN_GOLD_RATE;
}

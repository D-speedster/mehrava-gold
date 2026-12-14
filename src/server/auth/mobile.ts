import { normalizeNumber } from "../money";

/**
 * Normalise an Iranian mobile number to 09XXXXXXXXX.
 * Accepts Persian/Arabic digits, spaces/dashes, and the +98 / 98 / 0098 prefixes. Returns null if invalid.
 */
export function normalizeMobile(input: string): string | null {
  let digits = normalizeNumber(input).replace(/[-()\s]/g, "");
  if (digits.startsWith("+98")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("0098")) digits = "0" + digits.slice(4);
  else if (digits.startsWith("98") && digits.length === 12) digits = "0" + digits.slice(2);
  else if (digits.startsWith("9") && digits.length === 10) digits = "0" + digits;
  return /^09\d{9}$/.test(digits) ? digits : null;
}

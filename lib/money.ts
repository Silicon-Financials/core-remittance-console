// Same exponents as the backend's lib/money.ts. Not Intl: its CLDR digits differ from ISO 4217.
const ZERO_DECIMAL = new Set([
  "BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF", "UGX", "VND", "VUV", "XAF", "XOF", "XPF",
]);
const THREE_DECIMAL = new Set(["BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND"]);

export const exponentOf = (currency: string) => {
  if (ZERO_DECIMAL.has(currency)) return 0;
  if (THREE_DECIMAL.has(currency)) return 3;
  return 2;
};

/** Minor units arrive as digit strings; they never pass through a JS number. */
export const formatMinor = (amountMinor: string, currency: string): string => {
  const exponent = exponentOf(currency);
  const digits = amountMinor.padStart(exponent + 1, "0");
  const whole = BigInt(digits.slice(0, digits.length - exponent)).toLocaleString("en-GB");
  if (exponent === 0) return whole;
  return `${whole}.${digits.slice(-exponent)}`;
};

/** A typed amount ("150", "150.5") to minor units; null when it isn't a valid amount for the currency. */
export const parseMinor = (amount: string, currency: string): bigint | null => {
  const exponent = exponentOf(currency);
  const match = /^(\d{1,15})(?:\.(\d+))?$/.exec(amount.trim());
  if (!match) return null;
  const fraction = match[2] ?? "";
  if (fraction.length > exponent) return null;
  return BigInt(match[1] + fraction.padEnd(exponent, "0"));
};

/** Minor units back to what a person types, e.g. "250000" GBP to "2500.00"; no grouping. */
export const minorToInput = (amountMinor: string, currency: string): string => {
  const exponent = exponentOf(currency);
  const digits = amountMinor.padStart(exponent + 1, "0");
  if (exponent === 0) return digits;
  return `${digits.slice(0, digits.length - exponent)}.${digits.slice(-exponent)}`;
};

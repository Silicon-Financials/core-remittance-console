import { exponentOf } from "@/lib/money";
import type { PairOffer, PriceVersion, VersionState } from "./pricing.types";

/** The API's limit on the percentage fee: 20%. */
export const MAX_FEE_BPS = 2000;
const RATE_PLACES = 10;
const RATE_SCALE = BigInt(10) ** BigInt(RATE_PLACES);
const BPS_PER_WHOLE = BigInt(10_000);

/** Mirrors findOfferedPrice: a withdrawn or expired latest version offers nothing, and an older one never comes back. */
export const pairOffer = (versions: PriceVersion[], now: number): PairOffer => {
  const started = versions.filter((version) => Date.parse(version.validFrom) <= now);
  const upcoming = versions.filter((version) => Date.parse(version.validFrom) > now);
  const current = started[0] ?? null;
  const next = upcoming.length > 0 ? upcoming[upcoming.length - 1] : null;

  if (!current) return { state: "NO_PRICE", current, next };
  if (current.status === "WITHDRAWN") return { state: "WITHDRAWN", current, next };
  if (Date.parse(current.validUntil) <= now) return { state: "EXPIRED", current, next };
  return { state: "OFFERED", current, next };
};

export const versionState = (version: PriceVersion, current: PriceVersion | null, now: number): VersionState => {
  if (version.status === "WITHDRAWN") return "WITHDRAWN";
  if (Date.parse(version.validFrom) > now) return "SCHEDULED";
  if (version.id !== current?.id) return "REPLACED";
  if (Date.parse(version.validUntil) <= now) return "EXPIRED";
  return "OFFERED";
};

/** A typed rate to an integer scaled by 10^10, matching the API's rateSchema; null when invalid or zero. */
export const parseRate = (text: string): bigint | null => {
  const match = /^(\d{1,10})(?:\.(\d{1,10}))?$/.exec(text.trim());
  if (!match) return null;
  const scaled = BigInt(match[1] + (match[2] ?? "").padEnd(RATE_PLACES, "0"));
  if (scaled === BigInt(0)) return null;
  return scaled;
};

/** A typed percentage ("0.5") to basis points; null when invalid, past two decimals, or over the limit. */
export const parseFeePercent = (text: string): number | null => {
  const match = /^(\d{1,2})(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const bps = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (bps > MAX_FEE_BPS) return null;
  return bps;
};

/** The bureau's margin against the reference, in basis points; negative pays out above it. */
export const marginBps = (customerRate: bigint, referenceRate: bigint): bigint =>
  ((referenceRate - customerRate) * BPS_PER_WHOLE) / referenceRate;

export const versionMarginBps = (version: PriceVersion): bigint | null => {
  const customer = parseRate(version.customerRate);
  const reference = parseRate(version.referenceRate);
  if (customer === null || reference === null) return null;
  return marginBps(customer, reference);
};

interface QuoteInput {
  sendMinor: bigint;
  sendCurrency: string;
  receiveCurrency: string;
  customerRate: bigint;
  fixedFeeMinor: bigint;
  feeBps: number;
}

/** Same arithmetic as the API's priceQuote: the percentage fee rounds up, the receive amount rounds down. */
export const quotePrice = (input: QuoteInput) => {
  const percentageFee = (input.sendMinor * BigInt(input.feeBps) + BPS_PER_WHOLE - BigInt(1)) / BPS_PER_WHOLE;
  const feeMinor = input.fixedFeeMinor + percentageFee;

  const shift = exponentOf(input.receiveCurrency) - exponentOf(input.sendCurrency);
  let numerator = input.sendMinor * input.customerRate;
  let denominator = RATE_SCALE;
  if (shift > 0) numerator = numerator * BigInt(10) ** BigInt(shift);
  if (shift < 0) denominator = denominator * BigInt(10) ** BigInt(-shift);

  return { feeMinor, receiveMinor: numerator / denominator };
};

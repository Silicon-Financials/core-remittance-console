import type { PriceState } from "./pricing.types";

export const PRICE_STATE: Record<PriceState, { label: string; tone: string }> = {
  CURRENT: { label: "Current", tone: "bg-success text-success-foreground" },
  SCHEDULED: { label: "Scheduled", tone: "bg-neutral text-neutral-foreground" },
  REPLACED: { label: "Replaced", tone: "text-muted-foreground" },
  EXPIRED: { label: "Expired", tone: "bg-warning text-warning-foreground" },
  WITHDRAWN: { label: "Withdrawn", tone: "bg-critical text-critical-foreground" },
};

// Two separate facts about a route: whether it has a price, and whether the route itself is on.
export const HAS_PRICE = { label: "Current price", tone: "bg-success text-success-foreground" };
export const NO_PRICE = { label: "No current price", tone: "bg-warning text-warning-foreground" };
export const ROUTE_ON = { label: "Route on", tone: "text-muted-foreground" };
export const ROUTE_OFF = { label: "Route off", tone: "bg-neutral text-neutral-foreground" };

/** Basis points as a percentage, e.g. 50 to "0.50%". */
export const formatBps = (bps: number | bigint): string => {
  const value = BigInt(bps);
  const sign = value < BigInt(0) ? "-" : "";
  const absolute = value < BigInt(0) ? -value : value;
  const hundredths = String(absolute % BigInt(100)).padStart(2, "0");
  return `${sign}${absolute / BigInt(100)}.${hundredths}%`;
};

/** A decimal rate string with at least two places, e.g. "90.8" to "90.80". */
export const formatRate = (rate: string): string => {
  const [whole, fraction = ""] = rate.split(".");
  return `${Number(whole).toLocaleString("en-GB")}.${fraction.padEnd(2, "0")}`;
};

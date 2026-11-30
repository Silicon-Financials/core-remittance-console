import type { PairState, VersionState } from "./pricing.types";

export const PAIR_STATE: Record<PairState, { label: string; tone: string; dot: string }> = {
  OFFERED: { label: "Offered", tone: "bg-success text-success-foreground", dot: "bg-emerald-500" },
  EXPIRED: { label: "Expired", tone: "bg-warning text-warning-foreground", dot: "bg-amber-500" },
  WITHDRAWN: { label: "Withdrawn", tone: "bg-critical text-critical-foreground", dot: "bg-red-500" },
  NO_PRICE: { label: "No price", tone: "bg-neutral text-neutral-foreground", dot: "bg-muted-foreground/50" },
};

export const VERSION_STATE: Record<VersionState, { label: string; tone: string }> = {
  OFFERED: { label: "Offered", tone: "bg-success text-success-foreground" },
  SCHEDULED: { label: "Scheduled", tone: "bg-neutral text-neutral-foreground" },
  REPLACED: { label: "Replaced", tone: "text-muted-foreground" },
  EXPIRED: { label: "Expired", tone: "bg-warning text-warning-foreground" },
  WITHDRAWN: { label: "Withdrawn", tone: "bg-critical text-critical-foreground" },
};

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

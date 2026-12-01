import type { PayoutMethod } from "@/features/corridor/corridor.types";
import type { AnalyticsPeriod, SizeBand } from "./analytics.types";

export const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months" },
];

/** Payout methods in a fixed colour order, so a colour always means the same method. */
export const PAYOUT_SERIES: { method: PayoutMethod; label: string; color: string; swatch: string }[] = [
  { method: "MOBILE_WALLET", label: "Mobile wallet", color: "series-1", swatch: "bg-series-1" },
  { method: "BANK_ACCOUNT", label: "Bank account", color: "series-2", swatch: "bg-series-2" },
  { method: "CASH_PICKUP", label: "Cash pickup", color: "series-3", swatch: "bg-series-3" },
];

export const SIZE_BANDS: { band: SizeBand; label: string }[] = [
  { band: "UNDER_2_5K", label: "Under 2.5k" },
  { band: "2_5K_5K", label: "2.5k–5k" },
  { band: "5K_10K", label: "5k–10k" },
  { band: "10K_25K", label: "10k–25k" },
  { band: "25K_50K", label: "25k–50k" },
  { band: "OVER_50K", label: "Over 50k" },
];

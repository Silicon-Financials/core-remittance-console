import type { PayoutMethod } from "@/features/corridor/corridor.types";

export type AnalyticsPeriod = "3" | "6" | "12";

/** Transfer size bands, in dalasi paid out, since every corridor pays out in GMD. */
export type SizeBand = "UNDER_2_5K" | "2_5K_5K" | "5K_10K" | "10K_25K" | "25K_50K" | "OVER_50K";

/**
 * One calendar month of the bureau's business, already aggregated. Money is in whole dalasi:
 * fees charged in the send currency are converted at each transfer's own quoted rate.
 */
export interface MonthStats {
  /** First day of the month, ISO. */
  month: string;
  transfers: number;
  paidOutGmd: number;
  feeRevenueGmd: number;
  /** Customer rate below the reference rate, times the amount: what the exchange earns. */
  fxRevenueGmd: number;
  /** Paid out per origin country. */
  byOrigin: Record<string, number>;
  /** Transfers per payout method. */
  byPayout: Record<PayoutMethod, number>;
  newCustomers: number;
  returningCustomers: number;
  /** Each step of a transfer's life, counted once per quote. */
  funnel: { quotes: number; created: number; funded: number; paid: number };
  bySize: Record<SizeBand, number>;
}

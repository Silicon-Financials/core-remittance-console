import type { AnalyticsPeriod, MonthStats } from "./analytics.types";

/** The chosen period and the same length of time just before it, oldest month first. */
export const periodWindows = (months: MonthStats[], period: AnalyticsPeriod) => {
  const length = Number(period);
  return {
    current: months.slice(-length),
    previous: months.slice(-2 * length, -length),
  };
};

export const sumOf = (months: MonthStats[], pick: (month: MonthStats) => number) =>
  months.reduce((total, month) => total + pick(month), 0);

/** Percentage change against the previous period; null when there was nothing to compare with. */
export const percentChange = (current: number, previous: number): number | null => {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
};

/** A share as a whole-number percentage, e.g. 0.583 to "58%". */
export const formatShare = (part: number, whole: number) => {
  if (whole === 0) return "0%";
  return `${Math.round((part / whole) * 100)}%`;
};

export const formatChange = (change: number | null) => {
  if (change === null) return "New";
  const sign = change >= 0 ? "+" : "−";
  // One decimal only for small moves, where it tells "+0.4%" from "+0%".
  const places = Math.abs(change) < 10 ? 1 : 0;
  return `${sign}${Math.abs(change).toFixed(places)}%`;
};

const COMPACT = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
const WHOLE = new Intl.NumberFormat("en-GB");

/** Large dalasi totals read as "12.4M"; small ones keep every digit. */
export const formatGmd = (amount: number) => {
  if (amount >= 100_000) return `${COMPACT.format(amount)} GMD`;
  return `${WHOLE.format(amount)} GMD`;
};

export const formatCount = (count: number) => WHOLE.format(count);

const MONTH_LABEL = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const MONTH_YEAR_LABEL = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export const monthLabel = (iso: string) => MONTH_LABEL.format(new Date(iso));
export const monthYearLabel = (iso: string) => MONTH_YEAR_LABEL.format(new Date(iso));

import type { BalancePoint, LiquidityAccount, TopUp } from "./liquidity.types";

// Stand-in until the liquidity slice is wired; delete with it.
export const SAMPLE_LIQUIDITY_NOW = Date.UTC(2026, 10, 25, 15);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// Dalasi to bututs.
const toMinor = (dalasi: number) => String(dalasi * 100);

export const SAMPLE_LIQUIDITY_ACCOUNTS: LiquidityAccount[] = [
  {
    id: "modempay",
    connection: { id: "conn-modempay", label: "ModemPay" },
    currency: "GMD",
    bufferMinor: toMinor(250_000),
    latestBalance: {
      reportedMinor: toMinor(2_480_000),
      cutoffAt: new Date(SAMPLE_LIQUIDITY_NOW - 3 * MINUTE).toISOString(),
      estimatedMinor: toMinor(2_465_500),
      estimatedUnexplainedDifferenceMinor: toMinor(14_500),
    },
    fresh: true,
    activeReservedMinor: toMinor(312_500),
    consumedSinceMinor: toMinor(96_000),
    availableMinor: toMinor(2_480_000 - 312_500 - 96_000 - 250_000),
    waitingPayouts: 0,
  },
  // A partner with no balance endpoint: nothing to sync, so no capacity figure.
  {
    id: "trust-bank",
    connection: { id: "conn-trust", label: "Trust Bank" },
    currency: "GMD",
    bufferMinor: "0",
    latestBalance: null,
    fresh: false,
    activeReservedMinor: toMinor(418_000),
    consumedSinceMinor: "0",
    availableMinor: null,
    waitingPayouts: 0,
  },
];

/** Reported and estimated balance each hour for the last 24 hours, in dalasi. */
export const sampleBalanceHistory = (account: LiquidityAccount): BalancePoint[] => {
  if (!account.latestBalance) return [];
  const reportedNow = Number(account.latestBalance.reportedMinor) / 100;
  return Array.from({ length: 25 }, (_, index) => {
    const hoursAgo = 24 - index;
    // Drawn down by payouts through the day, topped up overnight.
    const drift = Math.sin(index / 3.4) * 0.12 + (hoursAgo > 16 ? 0.18 : 0) - index * 0.004;
    const reported = Math.round(reportedNow * (1 + drift));
    const estimated = Math.round(reported * (1 - 0.006 + Math.cos(index) * 0.004));
    return { at: new Date(SAMPLE_LIQUIDITY_NOW - hoursAgo * HOUR).toISOString(), reported, estimated };
  });
};

/** Average paid out per hour today, in dalasi: what runway divides by. */
export const samplePayoutPace = (account: LiquidityAccount) =>
  Math.round((Number(account.activeReservedMinor) + Number(account.consumedSinceMinor)) / 100 / 6);

const TOP_UPS = [
  { daysAgo: 0.4, dalasi: 1_500_000, after: 2_910_000 },
  { daysAgo: 2.1, dalasi: 1_000_000, after: 2_640_000 },
  { daysAgo: 3.6, dalasi: 2_000_000, after: 3_220_000 },
  { daysAgo: 6.2, dalasi: 750_000, after: 1_980_000 },
  { daysAgo: 8.9, dalasi: 1_250_000, after: 2_400_000 },
];

export const sampleTopUps = (account: LiquidityAccount): TopUp[] => {
  if (!account.latestBalance) return [];
  return TOP_UPS.map((topUp, index) => ({
    id: `${account.id}-topup-${index}`,
    seenAt: new Date(SAMPLE_LIQUIDITY_NOW - topUp.daysAgo * 24 * HOUR).toISOString(),
    amountMinor: toMinor(topUp.dalasi),
    balanceAfterMinor: toMinor(topUp.after),
  }));
};

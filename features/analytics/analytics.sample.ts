import type { MonthStats } from "./analytics.types";

// Stand-in until the analytics slice is wired; delete with it. 24 whole months, Dec 2024 to Nov 2026,
// so any period up to a year has an equal one before it to compare with.
const MONTHS = 24;

// December and the months before the school year are the busiest for sending home.
const SEASON = [1.35, 0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.2, 1.15, 0.95, 1, 1.1];

// The business grows about 3% a month; Spain and Germany open later and grow faster.
const growth = (index: number) => 1.03 ** index;

const buildMonth = (index: number): MonthStats => {
  const start = new Date(Date.UTC(2024, 11 + index, 1));
  const season = SEASON[start.getUTCMonth()];
  const transfers = Math.round(520 * growth(index) * season);

  const walletShare = 0.38 + index * 0.011;
  const cashShare = 0.34 - index * 0.008;
  const wallet = Math.round(transfers * walletShare);
  const cash = Math.round(transfers * cashShare);

  const averageGmd = 9_400 + index * 40;
  const paidOutGmd = transfers * averageGmd;
  const spainOpen = index >= 5 ? 1 : 0;
  const germanyOpen = index >= 14 ? 1 : 0;
  const spain = Math.round(paidOutGmd * spainOpen * (0.06 + index * 0.006));
  const germany = Math.round(paidOutGmd * germanyOpen * (0.02 + (index - 14) * 0.008));
  const us = Math.round(paidOutGmd * (0.24 - index * 0.002));

  const quotes = Math.round(transfers * (3.4 - index * 0.025));
  const newCustomers = Math.round(transfers * (0.3 - index * 0.004));

  return {
    month: start.toISOString(),
    transfers,
    paidOutGmd,
    feeRevenueGmd: Math.round(transfers * 118),
    fxRevenueGmd: Math.round(paidOutGmd * (0.0175 - index * 0.0001)),
    byOrigin: { GB: paidOutGmd - spain - germany - us, US: us, ES: spain, DE: germany },
    byPayout: { MOBILE_WALLET: wallet, CASH_PICKUP: cash, BANK_ACCOUNT: transfers - wallet - cash },
    newCustomers,
    returningCustomers: Math.round(transfers * 0.78) - newCustomers,
    funnel: { quotes, created: Math.round(transfers * 1.22), funded: Math.round(transfers * 1.06), paid: transfers },
    bySize: {
      UNDER_2_5K: Math.round(transfers * 0.08),
      "2_5K_5K": Math.round(transfers * 0.19),
      "5K_10K": Math.round(transfers * 0.33),
      "10K_25K": Math.round(transfers * 0.27),
      "25K_50K": Math.round(transfers * 0.09),
      OVER_50K: Math.round(transfers * 0.04),
    },
  };
};

export const SAMPLE_MONTHS: MonthStats[] = Array.from({ length: MONTHS }, (_, index) => buildMonth(index));

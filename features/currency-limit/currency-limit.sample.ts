import type { CurrencyLimit } from "./currency-limit.types";

// Stand-in until the currency limits slice is wired; delete with it.
const seed = (currency: string, max24h: number, max30d: number, updatedAt: string): CurrencyLimit => ({
  id: `limit-${currency.toLowerCase()}`,
  sendCurrency: currency,
  max24hMinor: String(max24h * 100),
  max30dMinor: String(max30d * 100),
  createdAt: "2026-03-02T10:00:00.000Z",
  updatedAt,
});

// SEK has no caps yet, so its corridor can't quote even once quoting is turned on.
export const SAMPLE_LIMITS: CurrencyLimit[] = [
  seed("GBP", 5_000, 20_000, "2026-09-14T09:30:00.000Z"),
  seed("USD", 2_000, 10_000, "2026-04-11T10:00:00.000Z"),
  seed("EUR", 3_000, 15_000, "2026-08-14T10:00:00.000Z"),
];

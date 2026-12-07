import type { Corridor } from "@/features/corridor/corridor.types";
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

// The corridors whose send currencies the caps are shown against.
const ORIGIN_CURRENCY: Record<string, string> = { GB: "GBP", US: "USD", SE: "SEK", DE: "EUR", ES: "EUR" };

const CORRIDOR_SEEDS = [
  { id: "corridor-gb", origin: "GB", min: 10, max: 5_000, ttl: 900, quotingEnabled: true, createdAt: "2026-03-02T10:00:00.000Z" },
  { id: "corridor-us", origin: "US", min: 20, max: 3_000, ttl: 900, quotingEnabled: true, createdAt: "2026-04-11T10:00:00.000Z" },
  { id: "corridor-es", origin: "ES", min: 10, max: 2_500, ttl: 600, quotingEnabled: true, createdAt: "2026-05-20T10:00:00.000Z" },
  { id: "corridor-de", origin: "DE", min: 10, max: 2_500, ttl: 900, quotingEnabled: true, createdAt: "2026-08-14T10:00:00.000Z" },
  { id: "corridor-se", origin: "SE", min: 100, max: 25_000, ttl: 1_800, quotingEnabled: false, createdAt: "2026-10-30T10:00:00.000Z" },
];

// Payouts are in dalasi only, so every corridor runs into The Gambia.
export const SAMPLE_CORRIDORS: Corridor[] = CORRIDOR_SEEDS.map((corridor) => ({
  id: corridor.id,
  direction: "INBOUND",
  originCountry: corridor.origin,
  destinationCountry: "GM",
  sendCurrency: ORIGIN_CURRENCY[corridor.origin],
  receiveCurrency: "GMD",
  minSendMinor: String(corridor.min * 100),
  maxSendMinor: String(corridor.max * 100),
  quoteTtlSeconds: corridor.ttl,
  quotingEnabled: corridor.quotingEnabled,
  createdAt: corridor.createdAt,
  updatedAt: corridor.createdAt,
}));

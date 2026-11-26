import { hoursOpen, isStaleClaim } from "@/features/cash-pickup/cash-pickup.rules";
import { SAMPLE_PICKUP_NOW, SAMPLE_PICKUP_ROWS } from "@/features/cash-pickup/cash-pickup.sample";
import type {
  CorridorSummary, OverviewException, OverviewMetric, OverviewRange, RecentTransfer, TransferPoint,
} from "./overview.types";

// Stand-in until the overview slice is wired; delete with it.
const HOUR = 3_600_000;
const END = Date.UTC(2026, 10, 25);
const SHAPE: Record<OverviewRange, { points: number; step: number; scale: number }> = {
  "24h": { points: 24, step: HOUR, scale: 0.25 },
  "7d": { points: 42, step: 4 * HOUR, scale: 1 },
  "30d": { points: 30, step: 24 * HOUR, scale: 6 },
};

export const sampleTransferPoints = (range: OverviewRange): TransferPoint[] => {
  const { points, step, scale } = SHAPE[range];

  return Array.from({ length: points }, (_, index) => {
    const rhythm = Math.sin(index / 2.3) * 11 + Math.cos(index * 1.3) * 5;
    const funded = Math.round((34 + rhythm + index * 0.15) * scale);
    const paid = Math.round((32 + rhythm * 0.9 + Math.sin(index * 1.7) * 4 + index * 0.15) * scale);
    return {
      at: new Date(END - (points - index) * step).toISOString(),
      funded,
      paid,
      volume: Math.round(paid * (7_400 + Math.sin(index * 0.9) * 900)),
      previousVolume: Math.round((30 + Math.sin(index / 2.6 + 0.8) * 8) * scale * 7_100),
    };
  });
};

export const SAMPLE_METRICS: OverviewMetric[] = [
  { label: "Transfers today", value: "248", change: "+12.4%", detail: "vs. yesterday", direction: "up", isGood: true },
  { label: "Awaiting funding", value: "31", change: "-6", detail: "since this morning", direction: "down", isGood: true },
  { label: "Ready for pickup", value: "17", change: "+3", detail: "across 4 branches", direction: "up", isGood: true },
  { label: "Exceptions", value: "5", change: "+2", detail: "need a decision", direction: "up", isGood: false },
];

export const SAMPLE_CORRIDORS: CorridorSummary[] = [
  { code: "GB", name: "GBP to GMD", country: "United Kingdom", transfers: 412, changePercent: 8.2 },
  { code: "US", name: "USD to GMD", country: "United States", transfers: 286, changePercent: 3.1 },
  { code: "SE", name: "SEK to GMD", country: "Sweden", transfers: 174, changePercent: 5.5 },
  { code: "DE", name: "EUR to GMD", country: "Germany", transfers: 139, changePercent: -1.4 },
  { code: "NO", name: "NOK to GMD", country: "Norway", transfers: 96, changePercent: 2.7 },
  { code: "ES", name: "EUR to GMD", country: "Spain", transfers: 71, changePercent: -4.8 },
];

export const SAMPLE_TRANSFERS: RecentTransfer[] = [
  { reference: "7K2M9QX4T1RB", customer: "Fatou Jallow", email: "fatou@example.com", status: "PAID", createdAt: "Nov 25, 14:32", amount: "18,450.00", currency: "GMD" },
  { reference: "3NV8HJ5W0CZE", customer: "Lamin Touray", email: "lamin@example.com", status: "SUBMITTED", createdAt: "Nov 25, 14:18", amount: "6,200.00", currency: "GMD" },
  { reference: "9B4TGA7Y2KPD", customer: "Isatou Sowe", email: "isatou@example.com", status: "PAYOUT_HELD", createdAt: "Nov 25, 13:56", amount: "42,000.00", currency: "GMD" },
  { reference: "1XQ6RM3E8VHF", customer: "Ebrima Camara", email: "ebrima@example.com", status: "FUNDED", createdAt: "Nov 25, 13:41", amount: "125,000.00", currency: "GMD" },
  { reference: "5DW0ZS9N4JGA", customer: "Mariama Bah", email: "mariama@example.com", status: "CREATED", createdAt: "Nov 25, 13:20", amount: "9,875.50", currency: "GMD" },
  { reference: "8PC2KT6B1XYM", customer: "Ousman Njie", email: "ousman@example.com", status: "FAILED", createdAt: "Nov 25, 12:58", amount: "3,400.00", currency: "GMD" },
];

const staleClaims = SAMPLE_PICKUP_ROWS.filter((pickup) => isStaleClaim(pickup, SAMPLE_PICKUP_NOW));
const oldestClaimHours = Math.max(...staleClaims.map((pickup) => hoursOpen(pickup, SAMPLE_PICKUP_NOW)));

export const SAMPLE_EXCEPTIONS: OverviewException[] = [
  { tag: "PICKUP", text: `${staleClaims.length} cash claims open over 4 hours`, age: `${oldestClaimHours}h`, href: "/cash-pickup" },
  { tag: "HELD", text: "Payout held, beneficiary name mismatch", age: "12m" },
  { tag: "RECON", text: "Statement line has no transfer", age: "1h" },
  { tag: "FUNDS", text: "ModemPay float below its buffer", age: "3h" },
  { tag: "KYC", text: "Expired document on an active customer", age: "6h" },
];

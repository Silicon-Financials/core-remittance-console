import { SAMPLE_CORRIDORS, SAMPLE_ROUTES } from "@/features/corridor/corridor.sample";
import type { FundingMethod, PayoutMethod } from "@/features/corridor/corridor.types";
import type { PricePair, PriceVersion, PricingStatus } from "./pricing.types";

// Stand-in until the pricing slice is wired; delete with it.
export const SAMPLE_PRICING_NOW = Date.UTC(2026, 10, 30, 12);

interface VersionSeed {
  id: string;
  corridorId: string;
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  rate: string;
  reference: string;
  fixedFeeMinor: string;
  feeBps: number;
  from: string;
  until: string;
  status: PricingStatus;
}

const SEEDS: VersionSeed[] = [
  { id: "price-gb-mw-3", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", rate: "91.1", reference: "92.6", fixedFeeMinor: "199", feeBps: 50, from: "2026-12-03T08:00:00Z", until: "2027-01-31T23:59:00Z", status: "PUBLISHED" },
  { id: "price-gb-mw-2", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", rate: "90.8", reference: "92.4", fixedFeeMinor: "199", feeBps: 50, from: "2026-11-15T08:00:00Z", until: "2026-12-31T23:59:00Z", status: "PUBLISHED" },
  { id: "price-gb-mw-1", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", rate: "89.95", reference: "91.8", fixedFeeMinor: "249", feeBps: 50, from: "2026-10-01T08:00:00Z", until: "2026-11-30T23:59:00Z", status: "PUBLISHED" },
  { id: "price-gb-ba-1", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "BANK_ACCOUNT", rate: "91.2", reference: "92.4", fixedFeeMinor: "299", feeBps: 0, from: "2026-11-01T08:00:00Z", until: "2026-12-01T18:00:00Z", status: "PUBLISHED" },
  { id: "price-gb-cp-2", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "CASH_PICKUP", rate: "89.5", reference: "92.4", fixedFeeMinor: "349", feeBps: 75, from: "2026-11-20T08:00:00Z", until: "2026-12-31T23:59:00Z", status: "WITHDRAWN" },
  { id: "price-gb-cp-1", corridorId: "corridor-gb", fundingMethod: "BANK_TRANSFER", payoutMethod: "CASH_PICKUP", rate: "90.1", reference: "92.1", fixedFeeMinor: "349", feeBps: 75, from: "2026-11-01T08:00:00Z", until: "2026-12-31T23:59:00Z", status: "PUBLISHED" },
  { id: "price-us-mw-1", corridorId: "corridor-us", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", rate: "71", reference: "72.1", fixedFeeMinor: "299", feeBps: 75, from: "2026-11-10T08:00:00Z", until: "2026-12-20T23:59:00Z", status: "PUBLISHED" },
  { id: "price-es-mw-1", corridorId: "corridor-es", fundingMethod: "MOBILE_WALLET", payoutMethod: "MOBILE_WALLET", rate: "77.2", reference: "78.5", fixedFeeMinor: "150", feeBps: 100, from: "2026-10-25T08:00:00Z", until: "2026-11-25T23:59:00Z", status: "PUBLISHED" },
  { id: "price-de-mw-1", corridorId: "corridor-de", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", rate: "77.4", reference: "78.5", fixedFeeMinor: "199", feeBps: 50, from: "2026-11-18T08:00:00Z", until: "2027-01-15T23:59:00Z", status: "PUBLISHED" },
];

const toVersion = (seed: VersionSeed): PriceVersion => ({
  id: seed.id,
  corridorId: seed.corridorId,
  fundingMethod: seed.fundingMethod,
  payoutMethod: seed.payoutMethod,
  customerRate: seed.rate,
  referenceRate: seed.reference,
  referenceSource: "Central Bank of The Gambia mid-rate",
  referenceObservedAt: seed.from,
  fixedFeeMinor: seed.fixedFeeMinor,
  feeBps: seed.feeBps,
  validFrom: seed.from,
  validUntil: seed.until,
  status: seed.status,
  publishedById: "user-1",
  createdAt: seed.from,
});

// One pair per route; the history endpoint takes a corridor and a method pair.
export const SAMPLE_PRICE_PAIRS: PricePair[] = SAMPLE_CORRIDORS.flatMap((corridor) =>
  (SAMPLE_ROUTES[corridor.id] ?? []).map((route) => ({
    key: `${corridor.id}:${route.fundingMethod}:${route.payoutMethod}`,
    corridor,
    fundingMethod: route.fundingMethod,
    payoutMethod: route.payoutMethod,
    versions: SEEDS.filter(
      (seed) => seed.corridorId === corridor.id && seed.fundingMethod === route.fundingMethod && seed.payoutMethod === route.payoutMethod,
    ).map(toVersion),
  })),
);

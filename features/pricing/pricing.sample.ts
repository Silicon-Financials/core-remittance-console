import type { Corridor, CorridorRoute, FundingMethod, PayoutMethod } from "@/features/corridor/corridor.types";
import type { PartnerRef } from "@/features/settlement/settlement.types";
import type { PricePair, PriceVersion, PricingStatus } from "./pricing.types";

// Stand-in until the pricing slice is wired; delete with it.

// Sample corridors and routes the unwired Pricing, Currency Limits and Partners pages still read.
const NORTHBRIDGE: PartnerRef = { id: "conn-northbridge", label: "Northbridge Pay" };
const EUROLINK: PartnerRef = { id: "conn-eurolink", label: "EuroLink Collect" };
const MODEMPAY: PartnerRef = { id: "conn-modempay", label: "ModemPay" };
const TRUST: PartnerRef = { id: "conn-trust", label: "Trust Bank" };

const ORIGIN_CURRENCY: Record<string, string> = { GB: "GBP", US: "USD", SE: "SEK", DE: "EUR", ES: "EUR" };

const CORRIDOR_SEEDS = [
  { id: "corridor-gb", origin: "GB", min: 10, max: 5_000, ttl: 900, quotingEnabled: true, createdAt: "2026-03-02T10:00:00.000Z" },
  { id: "corridor-us", origin: "US", min: 20, max: 3_000, ttl: 900, quotingEnabled: true, createdAt: "2026-04-11T10:00:00.000Z" },
  { id: "corridor-es", origin: "ES", min: 10, max: 2_500, ttl: 600, quotingEnabled: true, createdAt: "2026-05-20T10:00:00.000Z" },
  { id: "corridor-de", origin: "DE", min: 10, max: 2_500, ttl: 900, quotingEnabled: true, createdAt: "2026-08-14T10:00:00.000Z" },
  { id: "corridor-se", origin: "SE", min: 100, max: 25_000, ttl: 1_800, quotingEnabled: false, createdAt: "2026-10-30T10:00:00.000Z" },
];

// Payouts are in dalasi only, so every corridor runs into The Gambia.
export const SAMPLE_CORRIDORS: Corridor[] = CORRIDOR_SEEDS.map((seed) => ({
  id: seed.id,
  direction: "INBOUND",
  originCountry: seed.origin,
  destinationCountry: "GM",
  sendCurrency: ORIGIN_CURRENCY[seed.origin],
  receiveCurrency: "GMD",
  minSendMinor: String(seed.min * 100),
  maxSendMinor: String(seed.max * 100),
  quoteTtlSeconds: seed.ttl,
  quotingEnabled: seed.quotingEnabled,
  createdAt: seed.createdAt,
  updatedAt: seed.createdAt,
}));

export const SAMPLE_ROUTES: Record<string, CorridorRoute[]> = {
  "corridor-gb": [
    { id: "route-gb-1", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", enabled: true, collectionConnection: NORTHBRIDGE, payoutConnection: MODEMPAY },
    { id: "route-gb-2", fundingMethod: "BANK_TRANSFER", payoutMethod: "BANK_ACCOUNT", enabled: true, collectionConnection: NORTHBRIDGE, payoutConnection: TRUST },
    { id: "route-gb-3", fundingMethod: "BANK_TRANSFER", payoutMethod: "CASH_PICKUP", enabled: true, collectionConnection: NORTHBRIDGE, payoutConnection: null },
  ],
  "corridor-us": [{ id: "route-us-1", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", enabled: true, collectionConnection: NORTHBRIDGE, payoutConnection: MODEMPAY }],
  "corridor-es": [
    { id: "route-es-1", fundingMethod: "MOBILE_WALLET", payoutMethod: "MOBILE_WALLET", enabled: true, collectionConnection: EUROLINK, payoutConnection: MODEMPAY },
    { id: "route-es-2", fundingMethod: "BANK_TRANSFER", payoutMethod: "CASH_PICKUP", enabled: false, collectionConnection: EUROLINK, payoutConnection: null },
  ],
  "corridor-de": [{ id: "route-de-1", fundingMethod: "BANK_TRANSFER", payoutMethod: "MOBILE_WALLET", enabled: false, collectionConnection: EUROLINK, payoutConnection: MODEMPAY }],
  "corridor-se": [],
};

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

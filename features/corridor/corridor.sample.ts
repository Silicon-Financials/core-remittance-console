import type { PartnerRef } from "@/features/settlement/settlement.types";
import type { Corridor, CorridorRoute } from "./corridor.types";

// Stand-in until the corridors slice is wired; delete with it.
const NORTHBRIDGE: PartnerRef = { id: "conn-northbridge", label: "Northbridge Pay" };
const EUROLINK: PartnerRef = { id: "conn-eurolink", label: "EuroLink Collect" };
const MODEMPAY: PartnerRef = { id: "conn-modempay", label: "ModemPay" };
const TRUST: PartnerRef = { id: "conn-trust", label: "Trust Bank" };

export const SAMPLE_COLLECTION_PARTNERS = [NORTHBRIDGE, EUROLINK];
export const SAMPLE_PAYOUT_PARTNERS = [MODEMPAY, TRUST];

/** The send currency a new corridor from each origin starts with. */
export const ORIGIN_CURRENCY: Record<string, string> = { GB: "GBP", US: "USD", SE: "SEK", DE: "EUR", ES: "EUR" };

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

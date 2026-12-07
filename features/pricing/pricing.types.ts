import type { Corridor, FundingMethod, PayoutMethod } from "@/features/corridor/corridor.types";

export type PricingStatus = "PUBLISHED" | "WITHDRAWN";
/** One version's place in its route's history. The API works it out on its own clock, by the rule quotes use. */
export type PriceState = "CURRENT" | "SCHEDULED" | "REPLACED" | "EXPIRED" | "WITHDRAWN";

/** Rates are decimal strings, receive units per 1 send unit; never parsed as floats. */
export interface PriceVersion {
  id: string;
  corridorId: string;
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  customerRate: string;
  referenceRate: string;
  referenceSource: string;
  referenceObservedAt: string;
  fixedFeeMinor: string;
  feeBps: number;
  validFrom: string;
  validUntil: string;
  status: PricingStatus;
  publishedById: string;
  createdAt: string;
}

export interface PriceHistoryRow extends PriceVersion {
  state: PriceState;
}

/** GET /ops/tenants/:tenantId/corridors/:corridorId/prices, newest start first. */
export interface PriceHistoryPage {
  data: PriceHistoryRow[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

export type PriceCorridor = Pick<
  Corridor,
  "id" | "direction" | "originCountry" | "destinationCountry" | "sendCurrency" | "receiveCurrency" | "minSendMinor" | "maxSendMinor"
>;

/** One configured route and the price it is quoted at. */
export interface PriceBoardRow {
  routeId: string;
  /** The route's own switch. It says nothing about the price, and the price nothing about it. */
  enabled: boolean;
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  corridor: PriceCorridor;
  /** Null when the newest started version was withdrawn or has run out; an older one never comes back. */
  currentPrice: PriceVersion | null;
  /** The earliest version still to start that has not been withdrawn. */
  nextPrice: PriceVersion | null;
}

/** GET /ops/tenants/:tenantId/prices/board */
export interface PriceBoardPage {
  data: PriceBoardRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

export interface PriceBoardParams {
  page: number;
  limit: number;
}

/** POST /ops/tenants/:tenantId/corridors/:corridorId/prices. Times are ISO strings. */
export interface NewPriceInput {
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  customerRate: string;
  referenceRate: string;
  referenceSource: string;
  referenceObservedAt: string;
  fixedFeeMinor: string;
  feeBps: number;
  /** Left out to start now: the server stamps its own clock. */
  validFrom?: string;
  validUntil: string;
}

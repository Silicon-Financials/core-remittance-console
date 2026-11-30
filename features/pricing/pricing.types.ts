import type { Corridor, FundingMethod, PayoutMethod } from "@/features/corridor/corridor.types";

export type PricingStatus = "PUBLISHED" | "WITHDRAWN";
/** What a route offers right now, by the API's rule: the latest version that has started decides. */
export type PairState = "OFFERED" | "EXPIRED" | "WITHDRAWN" | "NO_PRICE";
/** One version's place in a route's history. */
export type VersionState = "OFFERED" | "SCHEDULED" | "REPLACED" | "EXPIRED" | "WITHDRAWN";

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

/** One corridor and method pair, with its versions newest start first. */
export interface PricePair {
  key: string;
  corridor: Corridor;
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  versions: PriceVersion[];
}

export interface PairOffer {
  state: PairState;
  /** The latest version that has started, whatever its status. */
  current: PriceVersion | null;
  /** The earliest version that hasn't started yet. */
  next: PriceVersion | null;
}

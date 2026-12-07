import type { PartnerRef } from "@/features/settlement/settlement.types";

export type CorridorDirection = "INBOUND" | "OUTBOUND";
export type FundingMethod = "BANK_TRANSFER" | "MOBILE_WALLET";
export type PayoutMethod = "BANK_ACCOUNT" | "MOBILE_WALLET" | "CASH_PICKUP";
/** Derived for display: quoting on with a route to carry it, quoting on with none, or off. */
export type CorridorState = "QUOTING" | "NO_ROUTE" | "OFF";

export interface Corridor {
  id: string;
  direction: CorridorDirection;
  originCountry: string;
  destinationCountry: string;
  sendCurrency: string;
  receiveCurrency: string;
  minSendMinor: string;
  maxSendMinor: string;
  quoteTtlSeconds: number;
  quotingEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CorridorRoute {
  id: string;
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  enabled: boolean;
  collectionConnection: PartnerRef;
  /** Null for cash pickup: the bureau pays out from its own branch. */
  payoutConnection: PartnerRef | null;
}

/** A corridor in the list, with how many of its routes are turned on. */
export interface CorridorRow extends Corridor {
  enabledRouteCount: number;
}

/** GET /ops/tenants/:tenantId/corridors */
export interface CorridorsPage {
  data: CorridorRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

export interface CorridorsParams {
  page: number;
  limit: number;
}

/** POST body for a new corridor. Limits are minor-unit digit strings in the send currency. */
export interface NewCorridorInput {
  direction: CorridorDirection;
  originCountry: string;
  destinationCountry: string;
  sendCurrency: string;
  receiveCurrency: string;
  minSendMinor: string;
  maxSendMinor: string;
  quoteTtlSeconds: number;
}

/** Only the settings being changed. */
export interface CorridorChanges {
  minSendMinor?: string;
  maxSendMinor?: string;
  quoteTtlSeconds?: number;
  quotingEnabled?: boolean;
}

export interface NewRouteInput {
  fundingMethod: FundingMethod;
  payoutMethod: PayoutMethod;
  collectionConnectionId: string;
  /** Left out for cash pickup. */
  payoutConnectionId?: string;
}

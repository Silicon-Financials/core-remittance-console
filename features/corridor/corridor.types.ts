import type { PartnerRef } from "@/features/settlement/settlement.types";

export type CorridorDirection = "INBOUND" | "OUTBOUND";
export type FundingMethod = "BANK_TRANSFER" | "MOBILE_WALLET";
export type PayoutMethod = "BANK_ACCOUNT" | "MOBILE_WALLET" | "CASH_PICKUP";
/** Derived for display: quoting on with a route to carry it, quoting on with none, or off. */
export type CorridorState = "LIVE" | "NO_ROUTE" | "OFF";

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

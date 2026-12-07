import type { CorridorDirection, CorridorState, FundingMethod, PayoutMethod } from "./corridor.types";

export const DIRECTION: Record<CorridorDirection, string> = { INBOUND: "Into The Gambia", OUTBOUND: "From The Gambia" };

export const FUNDING_METHOD: Record<FundingMethod, string> = { BANK_TRANSFER: "Bank transfer", MOBILE_WALLET: "Mobile wallet" };

export const PAYOUT_METHOD: Record<PayoutMethod, string> = { BANK_ACCOUNT: "Bank account", MOBILE_WALLET: "Mobile wallet", CASH_PICKUP: "Cash pickup" };

export const CORRIDOR_STATE: Record<CorridorState, { label: string; tone: string }> = {
  QUOTING: { label: "Quoting on", tone: "bg-success text-success-foreground" },
  NO_ROUTE: { label: "No route on", tone: "bg-warning text-warning-foreground" },
  OFF: { label: "Paused", tone: "bg-neutral text-neutral-foreground" },
};

/** Quote validity choices, in seconds; the API takes 60 to 3600. */
export const QUOTE_TTL_OPTIONS: Record<string, string> = {
  "300": "5 minutes",
  "600": "10 minutes",
  "900": "15 minutes",
  "1800": "30 minutes",
  "3600": "1 hour",
};

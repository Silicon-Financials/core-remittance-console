import type { PickupIdType, PickupState, PickupStatus } from "./cash-pickup.types";

export const PICKUP_STATUS: Record<PickupStatus, { label: string; dot: string; badge: string }> = {
  CLAIMED: { label: "Claimed", dot: "bg-amber-500", badge: "bg-warning text-warning-foreground" },
  CONFIRMED: { label: "Cash handed over", dot: "bg-emerald-600", badge: "bg-success text-success-foreground" },
  RELEASED: { label: "Released", dot: "bg-muted-foreground", badge: "bg-neutral text-neutral-foreground" },
};

export const PICKUP_STATE: Record<PickupState, { label: string; badge: string }> = {
  NOT_READY: { label: "Not ready", badge: "bg-neutral text-neutral-foreground" },
  READY: { label: "Ready to pay", badge: "bg-success text-success-foreground" },
  CLAIMED: { label: "Claimed", badge: "bg-warning text-warning-foreground" },
  PAID: { label: "Paid", badge: "bg-neutral text-neutral-foreground" },
};

export const ID_TYPE: Record<PickupIdType, string> = {
  NATIONAL_ID: "National ID",
  PASSPORT: "Passport",
  DRIVING_LICENCE: "Driving licence",
};

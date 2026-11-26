import type { TenantRole } from "@/components/app-shell/shell.types";
import type { PickupRow } from "./cash-pickup.types";

// These mirror the API, which remains the authority.
export const canLookUpPickup = (role: TenantRole) => role === "OPERATIONS" || role === "ADMIN";

export const canClaimPickup = (role: TenantRole) => role === "OPERATIONS";

export const canConfirmPickup = (pickup: PickupRow, role: TenantRole, userId: string) =>
  pickup.status === "CLAIMED" && role === "OPERATIONS" && pickup.claimedBy.id === userId;

// Past this, an open claim needs an admin to release it or record it as paid.
const STALE_CLAIM_HOURS = 4;
const HOUR = 3_600_000;

export const isStaleClaim = (pickup: PickupRow, now: number) =>
  pickup.status === "CLAIMED" && now - Date.parse(pickup.claimedAt) > STALE_CLAIM_HOURS * HOUR;

export const hoursOpen = (pickup: PickupRow, now: number) => Math.floor((now - Date.parse(pickup.claimedAt)) / HOUR);

// An admin never resolves their own claim.
export const canResolvePickup = (pickup: PickupRow, role: TenantRole, userId: string) =>
  pickup.status === "CLAIMED" && role === "ADMIN" && pickup.claimedBy.id !== userId;

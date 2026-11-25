import type { TenantRole } from "@/components/app-shell/shell.types";
import type { PickupRow } from "./cash-pickup.types";

// These mirror the API, which remains the authority.
export const canLookUpPickup = (role: TenantRole) => role === "OPERATIONS" || role === "ADMIN";

export const canClaimPickup = (role: TenantRole) => role === "OPERATIONS";

export const canConfirmPickup = (pickup: PickupRow, role: TenantRole, userId: string) =>
  pickup.status === "CLAIMED" && role === "OPERATIONS" && pickup.claimedBy.id === userId;

// An admin never resolves their own claim.
export const canResolvePickup = (pickup: PickupRow, role: TenantRole, userId: string) =>
  pickup.status === "CLAIMED" && role === "ADMIN" && pickup.claimedBy.id !== userId;

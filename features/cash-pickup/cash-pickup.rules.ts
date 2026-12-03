import type { TenantRole } from "@/components/app-shell/shell.types";
import type { BureauMembership } from "@/features/workspace/workspace.types";
import type { PickupRow } from "./cash-pickup.types";

// These mirror the API, which remains the authority.
export const canLookUpPickup = (role: TenantRole) => role === "OPERATIONS" || role === "ADMIN";

// Cash is paid from a branch, so a teller with none assigned neither claims nor confirms.
export const canPayCash = ({ role, branch }: BureauMembership) => role === "OPERATIONS" && branch !== null;

export const canConfirmPickup = (pickup: PickupRow, bureau: BureauMembership, userId: string) =>
  pickup.status === "CLAIMED" && canPayCash(bureau) && pickup.claimedBy.id === userId;

// Past this, an open claim needs an admin to release it or record it as paid.
const STALE_CLAIM_HOURS = 4;
const HOUR = 3_600_000;

export const isStaleClaim = (pickup: PickupRow, now: number) =>
  pickup.status === "CLAIMED" && now - Date.parse(pickup.claimedAt) > STALE_CLAIM_HOURS * HOUR;

export const hoursOpen = (pickup: PickupRow, now: number) => Math.floor((now - Date.parse(pickup.claimedAt)) / HOUR);

// An admin never resolves their own claim.
export const canResolvePickup = (pickup: PickupRow, role: TenantRole, userId: string) =>
  pickup.status === "CLAIMED" && role === "ADMIN" && pickup.claimedBy.id !== userId;

export type PickupStatus = "CLAIMED" | "CONFIRMED" | "RELEASED";
export type PickupState = "NOT_READY" | "READY" | "CLAIMED" | "PAID";
export type PickupIdType = "PASSPORT" | "NATIONAL_ID" | "DRIVING_LICENCE";
export type PickupOutcome = "CONFIRMED" | "RELEASED";

export interface PickupBranch {
  id: string;
  code: string;
  name: string;
}

export interface PickupStaff {
  id: string;
  name: string;
}

export interface PickupRow {
  id: string;
  transferId: string;
  status: PickupStatus;
  idType: PickupIdType;
  claimedBy: PickupStaff;
  claimedAt: string;
  resolvedBy: PickupStaff | null;
  resolvedAt: string | null;
  resolutionReason: string | null;
  branch: PickupBranch;
  reference: string;
  beneficiaryName: string;
  amountMinor: string;
  currency: string;
}

export interface PickupsPage {
  data: PickupRow[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

export interface PickupLookup {
  transferId: string;
  reference: string;
  state: PickupState;
  claim: { id: string; branch: PickupBranch; claimedAt: string; claimedByCaller: boolean } | null;
  /** Null unless the caller may pay or review this pickup now. */
  payment: { beneficiary: { fullName: string; country: string }; amountMinor: string; currency: string } | null;
}

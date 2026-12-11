import type { TenantRole } from "@/components/app-shell/shell.types";
import type { TransferDetail } from "./transfer.types";

const canAct = (role: TenantRole) => role === "ADMIN" || role === "OPERATIONS";

// Mirrors the API, which remains the authority: once funding starts, money may be moving.
export const canCancelTransfer = (transfer: TransferDetail, role: TenantRole) =>
  canAct(role) && transfer.status === "CREATED";

// A payout without a definitive failure is reconciled, never retried.
export const canRetryPayout = (transfer: TransferDetail, role: TenantRole) => {
  const lastPayout = transfer.operations.filter((operation) => operation.kind === "PAYOUT").at(-1);
  return canAct(role) && transfer.status === "PAYOUT_HELD" && lastPayout?.status === "FAILED";
};

// Mirrors the API, which sends journals to ADMIN and FINANCE only.
export const canReadLedger = (role: TenantRole) => role === "ADMIN" || role === "FINANCE";

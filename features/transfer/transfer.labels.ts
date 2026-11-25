import type { FundingMethod, OperationKind, OperationStatus, PayoutMethod, TransferStatus } from "./transfer.types";

export const TRANSFER_STATUS: Record<TransferStatus, { label: string; dot: string; badge: string }> = {
  CREATED: { label: "Awaiting funding", dot: "bg-muted-foreground", badge: "bg-neutral text-neutral-foreground" },
  FUNDING: { label: "Funding", dot: "bg-muted-foreground", badge: "bg-neutral text-neutral-foreground" },
  FUNDED: { label: "Funded", dot: "bg-indigo-500", badge: "bg-primary/10 text-primary-hover dark:bg-primary/20 dark:text-ring" },
  SUBMITTED: { label: "Submitted", dot: "bg-indigo-500", badge: "bg-primary/10 text-primary-hover dark:bg-primary/20 dark:text-ring" },
  PAID: { label: "Paid", dot: "bg-emerald-600", badge: "bg-success text-success-foreground" },
  PAYOUT_HELD: { label: "Payout held", dot: "bg-amber-500", badge: "bg-warning text-warning-foreground" },
  FAILED: { label: "Failed", dot: "bg-red-500", badge: "bg-critical text-critical-foreground" },
  CANCELLED: { label: "Cancelled", dot: "bg-muted-foreground", badge: "bg-neutral text-neutral-foreground" },
};

export const FUNDING_METHOD: Record<FundingMethod, string> = { BANK_TRANSFER: "Bank transfer", MOBILE_WALLET: "Mobile wallet" };

export const PAYOUT_METHOD: Record<PayoutMethod, string> = {
  BANK_ACCOUNT: "Bank account",
  MOBILE_WALLET: "Mobile wallet",
  CASH_PICKUP: "Cash pickup",
};

export const OPERATION_KIND: Record<OperationKind, string> = { COLLECTION: "Collection", PAYOUT: "Payout" };

export const OPERATION_STATUS: Record<OperationStatus, { label: string; dot: string }> = {
  CREATED: { label: "Created", dot: "bg-muted-foreground" },
  UNKNOWN: { label: "Unknown", dot: "bg-amber-500" },
  SUBMITTED: { label: "Submitted", dot: "bg-indigo-500" },
  SUCCEEDED: { label: "Succeeded", dot: "bg-emerald-600" },
  FAILED: { label: "Failed", dot: "bg-red-500" },
};

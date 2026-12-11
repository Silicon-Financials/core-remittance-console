import type { LineReview } from "./reconciliation.rules";
import type { CaseKind, CaseResolution, LineStatus, OperationKind, OperationStatus } from "./reconciliation.types";

export const CASE_KIND: Record<CaseKind, { label: string; meaning: string; dot: string }> = {
  MISSING_PLATFORM: {
    label: "Not in our records",
    meaning: "The partner reports money we cannot match to any of our operations.",
    dot: "bg-red-500",
  },
  MISSING_PARTNER: {
    label: "Missing from statement",
    meaning: "We recorded this as succeeded, but the partner's statement leaves it out.",
    dot: "bg-amber-500",
  },
  AMOUNT_VARIANCE: {
    label: "Amount differs",
    meaning: "Both sides have it, at different amounts. A variance is never applied, only corrected.",
    dot: "bg-orange-500",
  },
  STATUS_VARIANCE: {
    label: "Result differs",
    meaning: "The partner's result is not the one on our record.",
    dot: "bg-indigo-500",
  },
  DUPLICATE: {
    label: "Reported twice",
    meaning: "The statement lists the same operation more than once.",
    dot: "bg-fuchsia-500",
  },
};

export const RESOLUTION: Record<CaseResolution, string> = {
  PARTNER_RESULT_APPLIED: "Partner result applied",
  DISMISSED_FALSE_POSITIVE: "Dismissed, not a real difference",
  RESOLVED_EXTERNALLY: "Resolved outside INITIATE Remit",
};

export const OPERATION_KIND: Record<OperationKind, string> = { COLLECTION: "Collection", PAYOUT: "Payout" };

export const OPERATION_STATUS: Record<OperationStatus, string> = {
  CREATED: "Created",
  UNKNOWN: "Unknown",
  SUBMITTED: "Submitted",
  SUCCEEDED: "Succeeded",
  FAILED: "Failed",
};

export const LINE_STATUS: Record<LineStatus, string> = { SUCCEEDED: "Succeeded", FAILED: "Failed", PENDING: "Pending" };

export const LINE_REVIEW: Record<LineReview, { label: string; text: string; dot: string }> = {
  AMOUNT_DIFFERS: { label: "Amount differs", text: "text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  NEEDS_REVIEW: { label: "Needs review", text: "text-amber-700 dark:text-amber-400", dot: "bg-amber-500" },
  UNMATCHED: { label: "Unmatched", text: "text-red-600 dark:text-red-400", dot: "bg-red-500" },
  MATCHED: { label: "Matched", text: "text-emerald-700 dark:text-emerald-400", dot: "bg-emerald-500" },
};

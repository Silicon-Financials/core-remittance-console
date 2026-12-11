import type { TenantRole } from "@/components/app-shell/shell.types";
import type { OperationStatus, ReconciliationCase, StatementLine } from "./reconciliation.types";

// Mirrors the API's OPEN_STATUSES: an operation still waiting for a final result.
const OPEN_OPERATION: OperationStatus[] = ["CREATED", "UNKNOWN", "SUBMITTED"];

// Mirrors the API: finance reads cases, admins and operations resolve them.
export const canResolveCase = (role: TenantRole) => role === "ADMIN" || role === "OPERATIONS";

/** Why the partner's result can't be applied to this case, or null when it can; the API's checks, in order. */
export const applyBlocker = (item: ReconciliationCase): string | null => {
  if (item.kind !== "STATUS_VARIANCE") return "Only a result difference can take the partner's result.";
  if (!item.statementLine || !item.operation) return "The case has no matched line to take a result from.";
  if (item.statementLine.status === "PENDING") return "The partner reports no final result yet.";
  if (!OPEN_OPERATION.includes(item.operation.status)) {
    return `Our record is already ${item.operation.status.toLowerCase()}; there is nothing to apply.`;
  }
  const { detail } = item;
  if (detail.lineAmountMinor !== detail.operationAmountMinor || detail.lineCurrency !== detail.operationCurrency) {
    return "The amounts differ, and a variance is never applied.";
  }
  return null;
};

export type LineReview = "AMOUNT_DIFFERS" | "NEEDS_REVIEW" | "UNMATCHED" | "MATCHED";

/** Where a statement line stands, from the match made at import and the line's open cases. */
export const lineReview = (line: StatementLine): LineReview => {
  if (line.matchedOperationId === null) return "UNMATCHED";
  if (line.openCaseKinds.includes("AMOUNT_VARIANCE")) return "AMOUNT_DIFFERS";
  if (line.openCaseKinds.length > 0) return "NEEDS_REVIEW";
  return "MATCHED";
};

/** Why this case can't be resolved externally, or null when it can; the API's checks, in order. */
export const resolveExternallyBlocker = (item: ReconciliationCase): string | null => {
  if (item.kind !== "AMOUNT_VARIANCE" || !item.statementLine || !item.operation) return "Only an amount difference on a matched payout.";
  const { detail } = item;
  if (detail.lineKind !== "PAYOUT" || item.operation.kind !== "PAYOUT") return "Only a payout.";
  if (detail.lineStatus !== "SUCCEEDED" || detail.operationStatus !== "SUCCEEDED") return "Both sides must report a successful payout.";
  if (detail.lineCurrency !== detail.operationCurrency) return "The two sides report different currencies.";
  if (detail.lineAmountMinor === undefined || detail.operationAmountMinor === undefined) return "An amount is missing.";
  if (BigInt(detail.lineAmountMinor) >= BigInt(detail.operationAmountMinor)) return "Only a shortfall, where the partner paid less.";
  return null;
};

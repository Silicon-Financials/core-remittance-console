import type { TenantRole } from "@/components/app-shell/shell.types";
import type { OperationStatus, ReconciliationCase } from "./reconciliation.types";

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

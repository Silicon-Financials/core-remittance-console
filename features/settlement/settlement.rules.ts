import type { TenantRole } from "@/components/app-shell/shell.types";
import type { AllocationLine, AllocationPreview, SettlementObligation, SettlementSide } from "./settlement.types";

const DAY = 86_400_000;
// The API allocates at most this many items in one payment.
export const MAX_ALLOCATIONS = 100;

// Mirrors the API: admins and finance record money that moved, through a dev-only route for mock partners.
export const canRecordPayment = (role: TenantRole) => process.env.NODE_ENV !== "production" && (role === "ADMIN" || role === "FINANCE");

/** Midnight UTC today: due dates are UTC calendar days. */
export const utcToday = () => {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
};

/** Whole days from today to the due date; negative when overdue. */
export const daysUntil = (dueOn: string, today: number) => Math.round((Date.parse(dueOn) - today) / DAY);

export interface SettlementTarget {
  connectionId: string;
  side: SettlementSide;
  currency: string;
}

/** Still-owed items of one partner, side and currency, in the API's order: due date, then id. */
export const outstandingFor = (obligations: SettlementObligation[], target: SettlementTarget) =>
  obligations
    .filter((obligation) => {
      if (obligation.outstandingMinor === "0") return false;
      return obligation.connection.id === target.connectionId && obligation.side === target.side && obligation.currency === target.currency;
    })
    .sort((a, b) => {
      const byDue = Date.parse(a.dueOn) - Date.parse(b.dueOn);
      if (byDue !== 0) return byDue;
      return a.id.localeCompare(b.id);
    });

/** Walks the items in order; each takes what it still owes until the money runs out, like recordMockPayment. */
export const previewAllocation = (amountMinor: bigint, obligations: SettlementObligation[]): AllocationPreview => {
  let remaining = amountMinor;
  const lines: AllocationLine[] = obligations.map((obligation) => {
    const outstanding = BigInt(obligation.outstandingMinor);
    let applied = outstanding;
    if (remaining < applied) applied = remaining;
    remaining -= applied;

    let outcome: AllocationLine["outcome"] = "PARTIAL";
    if (applied === outstanding) outcome = "CLEARED";
    if (applied === BigInt(0)) outcome = "NOT_REACHED";
    return { obligation, appliedMinor: applied, leftMinor: outstanding - applied, outcome };
  });
  return { lines, unmatchedMinor: remaining };
};

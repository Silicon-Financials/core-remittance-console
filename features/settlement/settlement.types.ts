/** RECEIVABLE: the partner owes the bureau. PAYABLE: the bureau owes the partner. */
export type SettlementSide = "RECEIVABLE" | "PAYABLE";

export interface PartnerRef {
  id: string;
  label: string;
}

export interface SettlementPosition {
  connection: PartnerRef;
  side: SettlementSide;
  currency: string;
  outstandingMinor: string;
  overdueMinor: string;
  /** Paid but matched to nothing yet. */
  unallocatedMinor: string;
  /** Outstanding due in the next 7 days; the rest is due later. */
  dueThisWeekMinor: string;
  cycleDays: number;
}

export interface SettlementObligation {
  id: string;
  connection: PartnerRef;
  transfer: { id: string; reference: string };
  side: SettlementSide;
  currency: string;
  amountMinor: string;
  outstandingMinor: string;
  dueOn: string;
  createdAt: string;
}

export interface SettlementPayment {
  id: string;
  connection: PartnerRef;
  side: SettlementSide;
  currency: string;
  amountMinor: string;
  valueDate: string;
  reference: string;
  settledCount: number;
  unallocatedMinor: string;
}

export interface SkippedObligation {
  id: string;
  transferReference: string;
  connection: PartnerRef;
  occurredAt: string;
}

export interface DueDay {
  date: string;
  count: number;
}

export interface AllocationLine {
  obligation: SettlementObligation;
  appliedMinor: bigint;
  /** Still owed after this payment. */
  leftMinor: bigint;
  outcome: "CLEARED" | "PARTIAL" | "NOT_REACHED";
}

export interface AllocationPreview {
  lines: AllocationLine[];
  /** Money matched to no item: recorded, but left unexplained until a statement explains it. */
  unmatchedMinor: bigint;
}

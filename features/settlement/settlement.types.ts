/** RECEIVABLE: the partner owes the bureau. PAYABLE: the bureau owes the partner. */
export type SettlementSide = "RECEIVABLE" | "PAYABLE";

export interface PartnerRef {
  id: string;
  label: string;
}

export interface SettlementPosition {
  connection: PartnerRef;
  /** Only a mock partner's settlement can be recorded, and only off production. */
  isMock: boolean;
  side: SettlementSide;
  currency: string;
  outstandingMinor: string;
  overdueMinor: string;
  /** Paid but matched to nothing yet. */
  unallocatedMinor: string;
  /** Outstanding due in the next 7 days; the rest is due later. */
  dueThisWeekMinor: string;
  /** 0 settles the same day; null when the partner has no cycle. */
  cycleDays: number | null;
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
  unallocatedMinor: string;
}

export interface SkippedObligation {
  id: string;
  transferId: string;
  transferReference: string;
  connection: PartnerRef;
  occurredAt: string;
}

export interface DueDay {
  date: string;
  count: number;
}

/** Today and the next 20 days; overdue items are counted apart. */
export interface DueDays {
  days: DueDay[];
  overdueCount: number;
}

/** SETTLED: nothing left to pay. OUTSTANDING lists oldest due first, the order a payment allocates in. */
export type ObligationStatus = "OUTSTANDING" | "SETTLED";

/** A selected position narrows lists to one partner, side and currency; null means all. */
export interface SettlementScope {
  connectionId: string | null;
  side: SettlementSide | null;
  currency: string | null;
}

export interface CursorPage<T> {
  data: T[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

export interface MockPaymentBody {
  connectionId: string;
  side: SettlementSide;
  currency: string;
  reference: string;
  amountMinor: string;
  /** Omitted, the server pays items already due, oldest first. */
  obligationIds?: string[];
}

/** What the server actually applied; the preview before saving is only an estimate. */
export interface MockPaymentResult {
  id: string;
  currency: string;
  amountMinor: string;
  allocations: { obligationId: string; transferReference: string; amountMinor: string; leftMinor: string }[];
  unallocatedMinor: string;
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

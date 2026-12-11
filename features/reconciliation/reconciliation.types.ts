import type { PartnerRef } from "@/features/settlement/settlement.types";

export type CaseKind = "MISSING_PLATFORM" | "MISSING_PARTNER" | "AMOUNT_VARIANCE" | "STATUS_VARIANCE" | "DUPLICATE";
export type CaseResolution = "PARTNER_RESULT_APPLIED" | "DISMISSED_FALSE_POSITIVE" | "RESOLVED_EXTERNALLY";
export type OperationKind = "COLLECTION" | "PAYOUT";
export type OperationStatus = "CREATED" | "UNKNOWN" | "SUBMITTED" | "SUCCEEDED" | "FAILED";
export type LineStatus = "SUCCEEDED" | "FAILED" | "PENDING";
export type CaseAction = "APPLY" | "DISMISS";
export type CaseStatus = "open" | "resolved";

/** What each side said, flat, as the API stores it. A side the case has no record of is absent. */
export interface CaseDetail {
  reason: string | null;
  lineKind?: OperationKind;
  lineRequestKey?: string | null;
  lineExternalRef?: string | null;
  lineAmountMinor?: string;
  lineCurrency?: string;
  lineStatus?: LineStatus;
  operationRequestKey?: string;
  operationExternalRef?: string | null;
  operationAmountMinor?: string;
  operationCurrency?: string;
  operationStatus?: OperationStatus;
}

export interface ReconciliationCase {
  id: string;
  kind: CaseKind;
  detail: CaseDetail;
  createdAt: string;
  statementId: string;
  connection: PartnerRef;
  statementLine: { lineNumber: number; status: LineStatus; amountMinor: string; currency: string } | null;
  operation: { id: string; kind: OperationKind; status: OperationStatus; transfer: { id: string; reference: string } | null } | null;
  resolution: CaseResolution | null;
  resolutionReason: string | null;
  /** Set only when the case was resolved externally. */
  correctionReference: string | null;
  resolvedAt: string | null;
  resolvedBy: string | null;
}

export interface PartnerStatement {
  id: string;
  connection: PartnerRef;
  periodStart: string;
  periodEnd: string;
  importedAt: string;
  lineCount: number;
  openCaseCount: number;
}

export interface StatementLine {
  lineNumber: number;
  kind: OperationKind;
  externalRef: string | null;
  amountMinor: string;
  currency: string;
  status: LineStatus;
  occurredAt: string;
  matchedOperationId: string | null;
  /** Kinds of the open cases raised on this line. */
  openCaseKinds: CaseKind[];
}

/** GET .../reconciliation/summary: the Statement checks card and the tab counts. */
export interface ReconciliationSummary {
  openCount: number;
  resolvedCount: number;
  openByKind: Record<CaseKind, number>;
  oldestOpenAt: string | null;
  statementCount: number;
}

export interface CursorPage<T> {
  data: T[];
  pagination: { nextCursor: string | null; hasNextPage: boolean };
}

export interface StatementLinesPage {
  data: StatementLine[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

export interface CaseFilters {
  status: CaseStatus;
  kind: CaseKind | null;
  search: string;
}

/** POST .../cases/:caseId/resolve-externally. Both confirmations are the staff member's attestation. */
export interface ResolveExternallyBody {
  reason: string;
  correctionReference: string;
  beneficiaryReceivedShortfall: true;
  noLedgerAdjustmentOutstanding: true;
}

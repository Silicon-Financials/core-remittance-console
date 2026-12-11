import type { AccountCode, LedgerEvent, PostingSide } from "@/features/ledger/ledger.types";

export type TransferStatus =
  | "CREATED" | "FUNDING" | "FUNDED" | "SUBMITTED" | "PAID" | "PAYOUT_HELD" | "FAILED" | "CANCELLED";

export type FundingMethod = "BANK_TRANSFER" | "MOBILE_WALLET";
export type PayoutMethod = "BANK_ACCOUNT" | "MOBILE_WALLET" | "CASH_PICKUP";
export type OperationKind = "COLLECTION" | "PAYOUT";
export type OperationStatus = "CREATED" | "UNKNOWN" | "SUBMITTED" | "SUCCEEDED" | "FAILED";

/** legalName stays null until the customer fills their profile; accountName is the name they signed up with. */
export interface TransferCustomer {
  id: string;
  legalName: string | null;
  accountName: string;
}

export interface TransferRow {
  id: string;
  reference: string;
  status: TransferStatus;
  createdAt: string;
  sendCurrency: string;
  receiveCurrency: string;
  sendAmountMinor: string;
  receiveAmountMinor: string;
  beneficiaryName: string;
  customer: TransferCustomer;
}

export interface TransfersPage {
  data: TransferRow[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

export interface TransfersParams {
  status: TransferStatus | null;
  /** ISO time; inclusive. */
  from: string | null;
  /** An exact reference; the API matches nothing on a partial one. */
  reference: string;
  customerId: string | null;
}

export interface TransferEvent {
  fromStatus: TransferStatus | null;
  toStatus: TransferStatus;
  occurredAt: string;
}

export interface TransferOperation {
  id: string;
  kind: OperationKind;
  status: OperationStatus;
  amountMinor: string;
  currency: string;
  externalRef: string | null;
  failureReason: string | null;
  createdAt: string;
  settlement: { outstandingMinor: string; currency: string; dueOn: string } | null;
}

/** heldWith names the partner or branch for accounts that belong to one. */
export interface TransferPosting {
  id: string;
  accountCode: AccountCode;
  heldWith: string | null;
  side: PostingSide;
  amountMinor: string;
  currency: string;
}

export interface TransferJournal {
  id: string;
  eventType: LedgerEvent;
  occurredAt: string;
  postings: TransferPosting[];
}

/** The fields the dialog reads; the API also sends open cases and cash pickups. */
export interface TransferDetail {
  id: string;
  reference: string;
  status: TransferStatus;
  createdAt: string;
  customer: TransferCustomer;
  quote: {
    fundingMethod: FundingMethod;
    payoutMethod: PayoutMethod;
    sendCurrency: string;
    receiveCurrency: string;
    sendAmountMinor: string;
    feeMinor: string;
    totalPayableMinor: string;
    receiveAmountMinor: string;
    customerRate: string;
  };
  beneficiary: { fullName: string; country: string; provider: string | null; destinationLast4: string | null };
  timeline: TransferEvent[];
  operations: TransferOperation[];
  /** Null for roles the API does not show the ledger to. */
  journals: TransferJournal[] | null;
}

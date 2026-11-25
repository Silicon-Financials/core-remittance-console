export type TransferStatus =
  | "CREATED" | "FUNDING" | "FUNDED" | "SUBMITTED" | "PAID" | "PAYOUT_HELD" | "FAILED" | "CANCELLED";

export type FundingMethod = "BANK_TRANSFER" | "MOBILE_WALLET";
export type PayoutMethod = "BANK_ACCOUNT" | "MOBILE_WALLET" | "CASH_PICKUP";
export type OperationKind = "COLLECTION" | "PAYOUT";
export type OperationStatus = "CREATED" | "UNKNOWN" | "SUBMITTED" | "SUCCEEDED" | "FAILED";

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
  customer: { id: string; legalName: string };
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

export interface TransferDetail {
  id: string;
  reference: string;
  status: TransferStatus;
  createdAt: string;
  customer: { id: string; legalName: string };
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
}

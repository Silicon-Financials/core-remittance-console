import type { PayoutMethod, TransferStatus } from "@/features/transfer/transfer.types";

export type CustomerStatus = "ACTIVE" | "SUSPENDED";
export type KycStatus = "NOT_STARTED" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED";

export interface CustomerRow {
  id: string;
  legalName: string;
  email: string;
  phone: string;
  nationality: string;
  dateOfBirth: string;
  address: string;
  status: CustomerStatus;
  kycStatus: KycStatus;
  createdAt: string;
  transferCount: number;
  lastTransferAt: string | null;
  beneficiaryCount: number;
}

export interface CustomerTransfer {
  id: string;
  reference: string;
  status: TransferStatus;
  createdAt: string;
  receiveAmountMinor: string;
  receiveCurrency: string;
  beneficiaryName: string;
}

export interface CustomerBeneficiary {
  id: string;
  fullName: string;
  country: string;
  payoutMethod: PayoutMethod;
  provider: string | null;
  destinationLast4: string | null;
  isArchived: boolean;
}

export interface CustomerSummary {
  total: number;
  newThisMonth: number;
  /** Sign-ups per day, oldest first. */
  dailySignups: number[];
  approvalRate: number;
  activeSenders: number;
  /** Customers who sent in each of the last 12 weeks, oldest first. */
  weeklySenders: number[];
  byKyc: Record<KycStatus, number>;
  byNationality: { country: string; count: number }[];
}

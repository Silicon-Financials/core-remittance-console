import type { PayoutMethod } from "@/features/transfer/transfer.types";

export type CustomerStatus = "ACTIVE" | "SUSPENDED";
export type KycStatus = "NOT_STARTED" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED";

interface PageInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

/** A list row. Profile fields stay null until the customer fills them in the app. */
export interface CustomerRow {
  id: string;
  legalName: string | null;
  /** The name they signed up with; shown when there is no legal name yet. */
  accountName: string;
  email: string;
  phone: string | null;
  nationality: string | null;
  /** YYYY-MM-DD. */
  dateOfBirth: string | null;
  status: CustomerStatus;
  kycStatus: KycStatus;
  createdAt: string;
}

export interface CustomersPage {
  data: CustomerRow[];
  pagination: PageInfo;
}

export interface CustomersParams {
  page: number;
  limit: number;
  search: string;
  kycStatus: KycStatus | null;
  status: CustomerStatus | null;
}

/** Active beneficiaries only; the API leaves out archived ones. */
export interface CustomerBeneficiary {
  id: string;
  fullName: string;
  country: string;
  payoutMethod: PayoutMethod;
  provider: string | null;
  destinationLast4: string | null;
  createdAt: string;
}

export interface CustomerBeneficiariesPage {
  data: CustomerBeneficiary[];
  pagination: PageInfo;
}

import type { CustomerStatus, KycStatus } from "@/features/customer/customer.types";

/** NOT_STARTED is never queued: it has no submission to review. */
export type QueueStatus = Exclude<KycStatus, "NOT_STARTED">;
export type KycDecision = "APPROVED" | "CHANGES_REQUESTED" | "REJECTED";
export type DocumentType = "NATIONAL_ID" | "PASSPORT" | "DRIVERS_LICENCE" | "TIN_CERTIFICATE" | "SELFIE";

export interface KycQueueItem {
  id: string;
  customerId: string;
  legalName: string | null;
  status: QueueStatus;
  submittedAt: string;
}

/** GET /ops/tenants/:tenantId/kyc, oldest submission first. */
export interface KycQueuePage {
  data: KycQueueItem[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

export interface KycDocument {
  id: string;
  type: DocumentType;
  contentType: string;
  sizeBytes: number;
  submittedAt: string | null;
  createdAt: string;
}

/** GET /ops/tenants/:tenantId/kyc/:customerId */
export interface KycFile {
  customer: {
    id: string;
    status: CustomerStatus;
    legalName: string | null;
    dateOfBirth: string | null;
    nationality: string | null;
    phone: string | null;
    address: string | null;
    user: { email: string };
    kyc: {
      status: KycStatus;
      tinNumber: string | null;
      submittedAt: string | null;
      reviewedAt: string | null;
      reviewedById: string | null;
      /** What the customer was last told; the internal reason is never here. */
      customerMessage: string | null;
    } | null;
  };
  documents: KycDocument[];
  /** What the file still lacks, by the same rule the customer's submit uses. */
  missing: string[];
}

/** POST .../decision. The reason goes to the audit log only; the message is what the customer sees. */
export interface KycDecisionInput {
  decision: KycDecision;
  reason?: string;
  customerMessage?: string;
}

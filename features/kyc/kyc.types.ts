import type { KycStatus } from "@/features/customer/customer.types";

/** NOT_STARTED is never queued: it has no submission to review. */
export type QueueStatus = Exclude<KycStatus, "NOT_STARTED">;
export type KycDecision = "APPROVED" | "CHANGES_REQUESTED" | "REJECTED";
export type DocumentType = "NATIONAL_ID" | "PASSPORT" | "DRIVERS_LICENCE" | "TIN_CERTIFICATE" | "SELFIE";

export interface KycQueueItem {
  customerId: string;
  legalName: string;
  status: QueueStatus;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface KycDocument {
  id: string;
  type: DocumentType;
  contentType: string;
  sizeBytes: number;
  submittedAt: string;
}

export interface KycFile {
  customerId: string;
  legalName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  nationality: string;
  address: string;
  tinNumber: string | null;
  status: QueueStatus;
  submittedAt: string;
  customerMessage: string | null;
  documents: KycDocument[];
}

export interface KycSummary {
  inQueue: number;
  /** Submissions per day, last 14 days, oldest first. */
  dailySubmissions: number[];
  oldestWaitingHours: number;
  medianReviewHours: number;
  /** Median review hours per week, last 8 weeks, oldest first. */
  weeklyReviewHours: number[];
  decidedThisWeek: Record<KycDecision, number>;
}

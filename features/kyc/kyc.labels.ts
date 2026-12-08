import type { KycStatus } from "@/features/customer/customer.types";
import type { DocumentType, QueueStatus } from "./kyc.types";

export const QUEUE_STATUS: Record<QueueStatus, string> = {
  PENDING_REVIEW: "In review",
  CHANGES_REQUESTED: "Changes requested",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export const KYC_STATUS: Record<KycStatus, string> = { NOT_STARTED: "Not started", ...QUEUE_STATUS };

export const DOCUMENT_TYPE: Record<DocumentType, string> = {
  NATIONAL_ID: "National ID",
  PASSPORT: "Passport",
  DRIVERS_LICENCE: "Driving licence",
  TIN_CERTIFICATE: "TIN certificate",
  SELFIE: "Selfie",
};

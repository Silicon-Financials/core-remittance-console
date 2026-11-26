import type { TenantRole } from "@/components/app-shell/shell.types";
import type { DocumentType, KycFile } from "./kyc.types";

const HOUR = 3_600_000;
// Submissions waiting longer than this are flagged in the queue.
export const REVIEW_TARGET_HOURS = 24;

export const isOverdue = (submittedAt: string, now: number) => now - Date.parse(submittedAt) > REVIEW_TARGET_HOURS * HOUR;

// Mirrors the API: admins may read the file, only compliance decides, and only while it is in review.
export const canDecideKyc = (file: KycFile, role: TenantRole) => role === "COMPLIANCE" && file.status === "PENDING_REVIEW";

const ID_DOCUMENTS: DocumentType[] = ["NATIONAL_ID", "PASSPORT", "DRIVERS_LICENCE"];

/** Same checks as the API's missingRequirements(): one ID, a selfie, a TIN by number or certificate. */
export const kycRequirements = (file: KycFile) => {
  const types = file.documents.map((document) => document.type);
  return [
    { label: "Legal name, date of birth and nationality", isMet: file.legalName !== "" && file.dateOfBirth !== "" && file.nationality !== "" },
    { label: "Photo ID", isMet: types.some((type) => ID_DOCUMENTS.includes(type)) },
    { label: "Selfie", isMet: types.includes("SELFIE") },
    { label: "TIN number or certificate", isMet: file.tinNumber !== null || types.includes("TIN_CERTIFICATE") },
  ];
};

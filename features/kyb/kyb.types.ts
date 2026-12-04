export type KybStatus = "NOT_STARTED" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED";
export type KybDocumentType = "BUSINESS_REGISTRATION" | "OPERATING_LICENCE" | "TIN_CERTIFICATE";

export interface KybDetails {
  legalName: string | null;
  registrationNumber: string | null;
  tinNumber: string | null;
  licenceNumber: string | null;
  registeredAddress: string | null;
}

/** The API returns no file name, only what it stored about the upload. */
export interface KybDocument {
  id: string;
  type: KybDocumentType;
  contentType: string;
  sizeBytes: number;
  /** Set once sent for review; a submitted file is kept as evidence and can't be removed. */
  submittedAt: string | null;
  createdAt: string;
}

export interface KybFile extends KybDetails {
  status: KybStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  /** What the reviewer wants the bureau to read; the internal reason stays in the audit log. */
  bureauMessage: string | null;
  documents: KybDocument[];
}

/** The bureau's own file: the API adds what is still missing before it can be sent. */
export interface BureauKyb extends KybFile {
  missing: string[];
}

/** Only the details being replaced; the API has no way to clear one. */
export type KybDetailChanges = Partial<Record<keyof KybDetails, string>>;

export interface KybUpload {
  type: KybDocumentType;
  file: File;
}

/** A submitted bureau in the platform review queue, as the API lists it. */
export interface KybQueueItem {
  tenantId: string;
  tenantName: string;
  legalName: string | null;
  status: Exclude<KybStatus, "NOT_STARTED">;
  submittedAt: string;
}

export type KybDecision = "APPROVED" | "CHANGES_REQUESTED" | "REJECTED";

export interface KybRequirement {
  label: string;
  isMet: boolean;
  /** The field or document row to jump to. */
  anchor: string;
}

import type { KybDetails, KybDocument, KybFile, KybRequirement, KybStatus } from "./kyb.types";

// Same limits as the API's uploadComplianceDocument.
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];

// Mirrors EDITABLE_STATUSES: once sent, nothing changes until the review comes back.
export const isEditable = (status: KybStatus) => status === "NOT_STARTED" || status === "CHANGES_REQUESTED";

/** Mirrors missingRequirements in the API, in plain words: four details, two documents, and a TIN either way. */
export const kybRequirements = (details: KybDetails, documents: KybDocument[]): KybRequirement[] => {
  const hasDocument = (type: KybDocument["type"]) => documents.some((document) => document.type === type);
  return [
    { label: "Legal business name", isMet: Boolean(details.legalName), anchor: "kyb-legal-name" },
    { label: "Registration number", isMet: Boolean(details.registrationNumber), anchor: "kyb-registration" },
    { label: "Operating licence number", isMet: Boolean(details.licenceNumber), anchor: "kyb-licence" },
    { label: "Registered address", isMet: Boolean(details.registeredAddress), anchor: "kyb-address" },
    { label: "Business registration certificate", isMet: hasDocument("BUSINESS_REGISTRATION"), anchor: "kyb-doc-BUSINESS_REGISTRATION" },
    { label: "Operating licence", isMet: hasDocument("OPERATING_LICENCE"), anchor: "kyb-doc-OPERATING_LICENCE" },
    { label: "Tax ID, as a number or certificate", isMet: Boolean(details.tinNumber) || hasDocument("TIN_CERTIFICATE"), anchor: "kyb-tin" },
  ];
};

/** Same checks as the API's updateKybSchema, per field; null when the value is fine or left empty. */
export const detailProblem = (field: keyof KybDetails, value: string): string | null => {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (field === "tinNumber" && !/^\d{6,15}$/.test(trimmed)) return "Use 6 to 15 digits, no spaces.";
  if (field === "registeredAddress" && trimmed.length < 5) return "Give the full address.";
  if (trimmed.length < 2) return "Too short.";
  return null;
};

/** Why a chosen file can't be uploaded; null when it can. */
export const fileProblem = (file: File): string | null => {
  if (!ACCEPTED_DOCUMENT_TYPES.includes(file.type)) return "Use a PDF, JPG or PNG file.";
  if (file.size > MAX_DOCUMENT_BYTES) return "That file is over 10 MB.";
  return null;
};

export const formatBytes = (bytes: number) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const canSubmit = (file: KybFile) => isEditable(file.status) && kybRequirements(file, file.documents).every((requirement) => requirement.isMet);

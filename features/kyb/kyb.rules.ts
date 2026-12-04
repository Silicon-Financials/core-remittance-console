import type { BureauKyb, KybDetails, KybRequirement, KybStatus } from "./kyb.types";

// Same limits as the API's uploadComplianceDocument.
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const ACCEPTED_DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"];

// Mirrors EDITABLE_STATUSES: once sent, nothing changes until the review comes back.
export const isEditable = (status: KybStatus) => status === "NOT_STARTED" || status === "CHANGES_REQUESTED";

// One entry per value the API's `missing` list can hold. A TIN number or a TIN certificate is one item.
const CHECKLIST: { missingKey: string; label: string; anchor: string }[] = [
  { missingKey: "legalName", label: "Legal business name", anchor: "kyb-legal-name" },
  { missingKey: "registrationNumber", label: "Registration number", anchor: "kyb-registration" },
  { missingKey: "licenceNumber", label: "Operating licence number", anchor: "kyb-licence" },
  { missingKey: "registeredAddress", label: "Registered address", anchor: "kyb-address" },
  { missingKey: "BUSINESS_REGISTRATION", label: "Business registration certificate", anchor: "kyb-doc-BUSINESS_REGISTRATION" },
  { missingKey: "OPERATING_LICENCE", label: "Operating licence", anchor: "kyb-doc-OPERATING_LICENCE" },
  { missingKey: "tinNumber or TIN_CERTIFICATE", label: "Tax ID, as a number or certificate", anchor: "kyb-tin" },
];

/** The checklist as the API sees it: an item is met when the API no longer lists it as missing. */
export const kybRequirements = (missing: string[]): KybRequirement[] =>
  CHECKLIST.map(({ missingKey, label, anchor }) => ({ label, anchor, isMet: !missing.includes(missingKey) }));

/** Same checks as the API's updateKybSchema, per field; null when the value is fine or was never filled in. */
export const detailProblem = (field: keyof KybDetails, value: string, savedValue: string | null): string | null => {
  const trimmed = value.trim();
  // The API can replace a saved detail but not clear it.
  if (trimmed === "" && savedValue) return "This was already saved, so it needs a replacement. It can’t be left empty.";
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

export const canSubmit = (file: BureauKyb) => isEditable(file.status) && file.missing.length === 0;

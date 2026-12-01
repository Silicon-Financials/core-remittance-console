import type { KybDocumentType, KybStatus } from "./kyb.types";

export const DOCUMENT_TYPE: Record<KybDocumentType, { label: string; hint: string }> = {
  BUSINESS_REGISTRATION: { label: "Business registration certificate", hint: "From the Registrar of Companies." },
  OPERATING_LICENCE: { label: "Operating licence", hint: "Your money transfer or bureau de change licence." },
  TIN_CERTIFICATE: { label: "Tax ID (TIN) certificate", hint: "Not needed if you enter your TIN number above." },
};

/** The banner for each review state: what it means and what to do next. */
export const KYB_STATUS: Record<KybStatus, { label: string; title: string; detail: string; tone: string }> = {
  NOT_STARTED: {
    label: "Not sent yet",
    title: "Verify your business to go live",
    detail: "Gomindz checks every bureau before it can take real transfers. Fill in the details, add the documents, then send it for review.",
    tone: "border-primary/30 bg-primary/5",
  },
  PENDING_REVIEW: {
    label: "In review",
    title: "Gomindz is reviewing your business",
    detail: "Nothing can be changed while it’s in review. The result will show here.",
    tone: "border-sky-500/30 bg-sky-500/5",
  },
  CHANGES_REQUESTED: {
    label: "Changes needed",
    title: "A few things need fixing",
    detail: "Update what the reviewer asked for, then send it again.",
    tone: "border-amber-500/40 bg-warning",
  },
  APPROVED: {
    label: "Verified",
    title: "Your business is verified",
    detail: "Gomindz has approved your business details and documents.",
    tone: "border-emerald-500/30 bg-success",
  },
  REJECTED: {
    label: "Not approved",
    title: "Your business wasn’t approved",
    detail: "Contact Gomindz to talk through what happens next.",
    tone: "border-destructive/30 bg-critical",
  },
};

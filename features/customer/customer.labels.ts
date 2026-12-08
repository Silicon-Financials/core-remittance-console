import type { CustomerStatus, KycStatus } from "./customer.types";

export const KYC_STATUS: Record<KycStatus, { label: string; dot: string }> = {
  APPROVED: { label: "Approved", dot: "bg-emerald-600" },
  PENDING_REVIEW: { label: "In review", dot: "bg-indigo-500" },
  CHANGES_REQUESTED: { label: "Changes requested", dot: "bg-amber-500" },
  NOT_STARTED: { label: "Not started", dot: "bg-muted-foreground" },
  REJECTED: { label: "Rejected", dot: "bg-red-500" },
};

export const CUSTOMER_STATUS: Record<CustomerStatus, { label: string; dot: string }> = {
  ACTIVE: { label: "Active", dot: "bg-emerald-600" },
  SUSPENDED: { label: "Suspended", dot: "bg-red-500" },
};

// Fixed names, so the server and the browser render the same text.
export const COUNTRY_NAME: Record<string, string> = {
  GM: "The Gambia",
  SN: "Senegal",
  GB: "United Kingdom",
  US: "United States",
  SE: "Sweden",
  DE: "Germany",
  ES: "Spain",
};

/** The legal name once the customer has given it, else the name they signed up with. */
export const customerName = (row: { legalName: string | null; accountName: string }) => row.legalName ?? row.accountName;

export const NOT_PROVIDED = "Not provided";

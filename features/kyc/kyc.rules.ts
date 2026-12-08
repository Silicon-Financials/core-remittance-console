import type { TenantRole } from "@/components/app-shell/shell.types";
import type { KycStatus } from "@/features/customer/customer.types";

// Mirrors the API: admins may read the file, only compliance decides, and only while it is in review.
export const canDecideKyc = (status: KycStatus, role: TenantRole) => role === "COMPLIANCE" && status === "PENDING_REVIEW";

// Each row is met when none of its keys is in the API's missing list. The keys are the API's, verbatim.
const CHECKLIST = [
  { label: "Legal name, date of birth and nationality", missingKeys: ["legalName", "dateOfBirth", "nationality"] },
  { label: "Photo ID", missingKeys: ["NATIONAL_ID, PASSPORT or DRIVERS_LICENCE"] },
  { label: "Selfie", missingKeys: ["SELFIE"] },
  { label: "TIN number or certificate", missingKeys: ["tinNumber or TIN_CERTIFICATE"] },
];

/** The checklist rows, from the API's missing list. A key this list doesn't know still shows, as unmet. */
export const kycRequirements = (missing: string[]) => {
  const rows = CHECKLIST.map((item) => ({ label: item.label, isMet: !item.missingKeys.some((key) => missing.includes(key)) }));
  const knownKeys = CHECKLIST.flatMap((item) => item.missingKeys);
  for (const key of missing) {
    if (!knownKeys.includes(key)) rows.push({ label: key, isMet: false });
  }
  return rows;
};

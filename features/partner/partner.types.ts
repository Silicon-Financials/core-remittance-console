import type { PartnerRef } from "@/features/settlement/settlement.types";

/** What a partner does for the bureau. Not served by the API yet; see the wiring notes. */
export type PartnerRole = "COLLECTS" | "PAYS_OUT";
/** Plain status for bureau staff, derived from the connection's fields. */
export type PartnerState = "ACTIVE" | "SETUP_NEEDED" | "PAUSED";
export type NextActionKind = "CONTACT" | "FINISH_SETUP" | "ADD_SETTLEMENT" | "TURN_ON";

/** A technical failure, shown only in the setup view. Not served by the API yet. */
export interface PartnerIssue {
  /** Plain words for the directory, e.g. "Some payouts failed today". */
  summary: string;
  code: string;
  detail: string;
  at: string;
}

export interface PartnerConnection {
  id: string;
  providerKey: string;
  managedBy: "TENANT" | "PLATFORM";
  label: string;
  accountRef: string | null;
  status: "ACTIVE" | "DISABLED";
  payoutPrefunded: boolean;
  /** Days from a result to its settlement due date; null until agreed. */
  settlementCycleDays: number | null;
  hasCredentials: boolean;
  hasWebhookSecret: boolean;
  createdAt: string;
  updatedAt: string;
  // Sample-only until the API serves them.
  roles: PartnerRole[];
  needsCredentials: boolean;
  needsWebhookSecret: boolean;
  webhookUrl: string | null;
  lastIssue: PartnerIssue | null;
}

/** GET /ops/tenants/:tenantId/partner-connections, read for pickers. */
export interface PartnerOptionsPage {
  data: PartnerRef[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

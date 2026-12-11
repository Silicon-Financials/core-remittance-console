import type { PayoutMethod } from "@/features/corridor/corridor.types";
import type { PartnerRef } from "@/features/settlement/settlement.types";

/** Plain status for bureau staff, derived from the connection's fields. */
export type PartnerState = "ACTIVE" | "SETUP_NEEDED" | "PAUSED";
export type NextActionKind = "FINISH_SETUP" | "ADD_SETTLEMENT" | "TURN_ON";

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
  /** Whether this provider takes API keys at all; hasCredentials says if they are saved. */
  needsCredentials: boolean;
  hasCredentials: boolean;
  needsWebhookSecret: boolean;
  hasWebhookSecret: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Where a partner is set up, from every route that names it, on or off. Not a promise that payments work. */
export interface ConfiguredUsage {
  /** Origin countries of the routes it collects for. */
  collectsFrom: string[];
  paysOutBy: PayoutMethod[];
}

export interface PartnerRow extends PartnerConnection {
  configuredUsage: ConfiguredUsage;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

/** GET /ops/tenants/:tenantId/partner-connections */
export interface PartnersPage {
  data: PartnerRow[];
  pagination: Pagination;
}

export interface PartnersParams {
  page: number;
  limit: number;
}

/** The same list, read for pickers. */
export interface PartnerOptionsPage {
  data: (PartnerRef & { payoutPrefunded: boolean })[];
  pagination: Pagination;
}

/** PUT .../secrets. Write-only: the API never returns either value. */
export interface PartnerSecrets {
  credentials?: Record<string, string>;
  webhookSecret?: string;
}

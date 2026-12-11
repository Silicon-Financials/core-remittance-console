export type AuditActorType = "PLATFORM_ADMIN" | "STAFF" | "CUSTOMER" | "SYSTEM" | "CLI";
export type AuditArea = "TRANSFERS" | "CUSTOMERS" | "STAFF" | "SETTINGS" | "FINANCE" | "VERIFICATION" | "GOMINDZ";

type AuditValue = string | number | boolean | null;

/** One row of the audit log, as the API returns it. Snapshots hold allowlisted fields only. */
export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorType: AuditActorType;
  actorUserId: string | null;
  /** Null for automatic and command-line events, or a person whose account is gone. */
  actorName: string | null;
  tenantId: string | null;
  /** The bureau affected; null for platform-wide records. */
  tenantName: string | null;
  action: string;
  resourceType: string;
  resourceId: string;
  changes: { before: Record<string, AuditValue> | null; after: Record<string, AuditValue> | null } | null;
  reason: string | null;
  requestId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}

export interface AuditFilters {
  /** Part of a person's name. */
  actor: string;
  /** Platform feed only. */
  bureau: string;
  /** Null for no action filter; an empty list matches nothing. */
  actions: string[] | null;
}

export interface AuditPage {
  data: AuditEvent[];
  pagination: { nextCursor: string | null; hasNextPage: boolean };
}

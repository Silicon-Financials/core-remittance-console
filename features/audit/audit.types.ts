export type AuditActorType = "PLATFORM_ADMIN" | "STAFF" | "CUSTOMER" | "SYSTEM" | "CLI";
export type AuditArea = "TRANSFERS" | "CUSTOMERS" | "STAFF" | "SETTINGS" | "FINANCE" | "VERIFICATION" | "GOMINDZ";

type AuditValue = string | number | boolean | null;

/** One row of the audit log, as the API returns it. Snapshots hold allowlisted fields only. */
export interface AuditEvent {
  id: string;
  occurredAt: string;
  actorType: AuditActorType;
  actorUserId: string | null;
  /** Sample-only until the API returns the actor's name; see the wiring notes. */
  actorName: string | null;
  /** The bureau affected; null for platform-wide records. Sample-only name, the API returns tenantId. */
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

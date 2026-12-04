import type { TenantRole } from "@/components/app-shell/shell.types";

/** One person in the bureau, as the staff list returns them. */
export interface StaffMember {
  id: string;
  role: TenantRole;
  /** Only Operations staff have one: the branch they pay cash out from. */
  branch: { id: string; code: string; name: string } | null;
  createdAt: string;
  user: { name: string; email: string };
}

interface PageInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

/** GET /ops/tenants/:tenantId/staff */
export interface StaffPage {
  data: StaffMember[];
  pagination: PageInfo;
}

/** One toolbar filters both lists: staff by name or email, invitations by email. */
export interface StaffListParams {
  page: number;
  limit: number;
  search: string;
  role: TenantRole | null;
}

/** A change waiting for its confirmation and audit reason. */
export type StaffChange =
  | { kind: "ROLE"; member: StaffMember; role: TenantRole }
  | { kind: "BRANCH"; member: StaffMember; branchId: string | null }
  | { kind: "REMOVE"; member: StaffMember };

/** A pending invitation, as the invitations list returns it. */
export interface StaffInvitation {
  id: string;
  email: string;
  role: TenantRole;
  status: "PENDING" | "ACCEPTED" | "REVOKED";
  expiresAt: string;
  /** When the email provider accepted the message; null if it never went out. */
  sentAt: string | null;
  /** Set while the email is being sent; a resend waits until it passes. */
  deliveryLeaseUntil: string | null;
  createdAt: string;
}

/** GET /ops/tenants/:tenantId/invitations */
export interface InvitationsPage {
  data: StaffInvitation[];
  pagination: PageInfo;
}

export interface InviteInput {
  email: string;
  role: TenantRole;
  /** The same key on a retry of the same email and role, so the API sends one email. */
  idempotencyKey: string;
}

/** Derived for display: the API keeps an expired invitation as PENDING. */
export type InviteState = "WAITING" | "SENDING" | "NOT_SENT" | "EXPIRED";

export type ActivityKind = "CASH_PAID" | "CUSTOMERS_CHECKED" | "MONEY_RECORDED" | "SETTINGS_CHANGED";

/** What one person did this week, counted from the audit log. Not served by the API yet. */
export interface StaffActivity {
  memberId: string;
  counts: Record<ActivityKind, number>;
}

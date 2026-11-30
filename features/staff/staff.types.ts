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

/** A change waiting for its confirmation and audit reason. */
export type StaffChange =
  | { kind: "ROLE"; member: StaffMember; role: TenantRole }
  | { kind: "BRANCH"; member: StaffMember; branchId: string | null }
  | { kind: "REMOVE"; member: StaffMember };

export type ActivityKind = "CASH_PAID" | "CUSTOMERS_CHECKED" | "MONEY_RECORDED" | "SETTINGS_CHANGED";

/** What one person did this week, counted from the audit log. Not served by the API yet. */
export interface StaffActivity {
  memberId: string;
  counts: Record<ActivityKind, number>;
}

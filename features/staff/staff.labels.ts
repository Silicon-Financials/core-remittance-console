import type { TenantRole } from "@/components/app-shell/shell.types";
import type { ActivityKind, InviteState } from "./staff.types";

export const ROLE_LABEL: Record<TenantRole, string> = {
  ADMIN: "Admin",
  COMPLIANCE: "Compliance",
  OPERATIONS: "Operations",
  FINANCE: "Finance",
};

/** What each role does, in the words a bureau manager would use. */
export const ROLE_PURPOSE: Record<TenantRole, string> = {
  ADMIN: "Runs the bureau: staff, partners, prices and settings.",
  OPERATIONS: "Handles transfers and pays out cash at a branch.",
  COMPLIANCE: "Checks customers and reviews their documents.",
  FINANCE: "Keeps the books: ledger, balances and settlement.",
};

export const INVITE_STATE: Record<InviteState, { label: string; dot: string; isProblem: boolean }> = {
  WAITING: { label: "Waiting for them", dot: "bg-sky-500", isProblem: false },
  SENDING: { label: "Sending the email", dot: "bg-muted-foreground/50", isProblem: false },
  NOT_SENT: { label: "Email didn’t go out", dot: "bg-amber-500", isProblem: true },
  EXPIRED: { label: "Link expired", dot: "bg-amber-500", isProblem: true },
};

/** Role filter chips, in the order the table reads. */
export const ROLE_FILTER: Record<TenantRole, { label: string; dot: string }> = {
  ADMIN: { label: "Admin", dot: "bg-chart-1" },
  OPERATIONS: { label: "Operations", dot: "bg-emerald-500" },
  COMPLIANCE: { label: "Compliance", dot: "bg-amber-500" },
  FINANCE: { label: "Finance", dot: "bg-sky-500" },
};

export const ACTIVITY: Record<ActivityKind, { label: string; color: string }> = {
  CASH_PAID: { label: "Cash paid out", color: "bg-emerald-500" },
  CUSTOMERS_CHECKED: { label: "Customers checked", color: "bg-amber-500" },
  MONEY_RECORDED: { label: "Payments recorded", color: "bg-sky-500" },
  SETTINGS_CHANGED: { label: "Settings changed", color: "bg-chart-1" },
};

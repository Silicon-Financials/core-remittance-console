import type { TenantRole } from "@/components/app-shell/shell.types";
import type { ActivityKind } from "./staff.types";

export const ROLE_LABEL: Record<TenantRole, string> = {
  ADMIN: "Admin",
  COMPLIANCE: "Compliance",
  OPERATIONS: "Operations",
  FINANCE: "Finance",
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

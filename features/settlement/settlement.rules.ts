import type { TenantRole } from "@/components/app-shell/shell.types";

const DAY = 86_400_000;

// Mirrors the API: admins and finance record money that moved.
export const canRecordPayment = (role: TenantRole) => role === "ADMIN" || role === "FINANCE";

/** Whole days from `now` to the due date; negative when overdue. */
export const daysUntil = (dueOn: string, now: number) => Math.round((Date.parse(dueOn) - now) / DAY);

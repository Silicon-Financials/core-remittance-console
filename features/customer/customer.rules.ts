import type { TenantRole } from "@/components/app-shell/shell.types";

// Mirrors the API: only compliance staff suspend or reactivate a customer.
export const canChangeCustomerStatus = (role: TenantRole) => role === "COMPLIANCE";

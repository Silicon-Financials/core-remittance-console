import type { TenantRole } from "@/components/app-shell/shell.types";

// Mirrors the API: only admins change the safety buffer.
export const canEditBuffer = (role: TenantRole) => role === "ADMIN";

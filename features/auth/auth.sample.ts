import type { TenantRole } from "@/components/app-shell/shell.types";

/** What GET /invitations/:token returns: enough to say who invited whom, and whether to sign in or sign up. */
export interface InvitationPreview {
  email: string;
  /** Null for an invitation to the Gomindz platform itself. */
  tenantName: string | null;
  role: TenantRole | null;
  accountExists: boolean;
  expiresAt: string;
}

// Stand-in until the auth slice is wired; delete with it. Any other token reads as expired or used.
export const SAMPLE_INVITATIONS_BY_TOKEN: Record<string, InvitationPreview> = {
  "demo-new": { email: "sainey@example.com", tenantName: "Kairaba Express", role: "OPERATIONS", accountExists: false, expiresAt: "2026-12-06T12:00:00.000Z" },
  "demo-existing": { email: "awa@example.com", tenantName: "Banjul Forex", role: "ADMIN", accountExists: true, expiresAt: "2026-12-08T12:00:00.000Z" },
};

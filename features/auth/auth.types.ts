import type { TenantRole } from "@/components/app-shell/shell.types";

/** GET /invitations/:token: enough to say who invited whom, and whether to sign in or sign up. */
export interface InvitationPreview {
  email: string;
  /** Null for an invitation to the Gomindz platform itself. */
  tenantName: string | null;
  role: TenantRole | null;
  accountExists: boolean;
  expiresAt: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface RegisterFromInvitationInput {
  token: string;
  name: string;
  password: string;
}

export interface AcceptedInvitation {
  /** Null for a platform-admin invitation. */
  tenantId: string | null;
  role: TenantRole | null;
}

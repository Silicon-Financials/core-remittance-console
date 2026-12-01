/** One signed-in device, as Better Auth's listSessions returns it; the token never reaches this page. */
export interface AccountSession {
  id: string;
  createdAt: string;
  /** Moves each time the session is used, so it reads as "last active". */
  updatedAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
  /** True for the browser showing this page. */
  isCurrent: boolean;
}

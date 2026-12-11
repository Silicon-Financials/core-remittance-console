/** One signed-in device, from Better Auth's listSessions. The token is kept only to sign that device out; it is never shown. */
export interface AccountSession {
  id: string;
  token: string;
  createdAt: string;
  /** Moves each time the session is used, so it reads as "last active". */
  updatedAt: string;
  expiresAt: string;
  ipAddress: string | null;
  userAgent: string | null;
}

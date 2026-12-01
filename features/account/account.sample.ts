import type { AccountSession } from "./account.types";

// Stand-in until the account slice is wired; delete with it.
const NOW = Date.UTC(2026, 11, 1, 12);
const at = (minutesAgo: number) => new Date(NOW - minutesAgo * 60_000).toISOString();
const IN_A_WEEK = new Date(NOW + 7 * 86_400_000).toISOString();

export const SAMPLE_ACCOUNT_NOW = NOW;

export const SAMPLE_ACCOUNT_SESSIONS: AccountSession[] = [
  {
    id: "session-1",
    createdAt: at(60 * 26),
    updatedAt: at(1),
    expiresAt: IN_A_WEEK,
    ipAddress: "102.164.4.52",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.86 Safari/537.36",
    isCurrent: true,
  },
  {
    id: "session-2",
    createdAt: at(60 * 50),
    updatedAt: at(60 * 3),
    expiresAt: IN_A_WEEK,
    ipAddress: "41.223.208.17",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    isCurrent: false,
  },
  {
    id: "session-3",
    createdAt: at(60 * 24 * 5),
    updatedAt: at(60 * 24 * 4),
    expiresAt: IN_A_WEEK,
    ipAddress: "197.255.162.9",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.70",
    isCurrent: false,
  },
];

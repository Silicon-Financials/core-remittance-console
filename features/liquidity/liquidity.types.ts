export interface LiquidityAccount {
  id: string;
  connection: { id: string; label: string };
  currency: string;
  bufferMinor: string;
  /** The partner's last reported balance; null until the first sync. */
  latestBalance: {
    reportedMinor: string;
    cutoffAt: string;
    estimatedMinor: string | null;
    estimatedUnexplainedDifferenceMinor: string | null;
  } | null;
  /** The API's own judgement of whether the last balance is recent. */
  fresh: boolean;
  activeReservedMinor: string;
  /** Paid since the last balance, so not yet reflected in it. */
  consumedSinceMinor: string;
  /** What new payouts can still use: reported, less reserved, spent since and buffer. */
  availableMinor: string | null;
  waitingPayouts: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

/** GET /ops/tenants/:tenantId/liquidity-accounts */
export interface LiquidityAccountsPage {
  data: LiquidityAccount[];
  pagination: Pagination;
}

/** One balance reading from the partner, at the time it covers. */
export interface LiquiditySnapshot {
  id: string;
  reportedMinor: string;
  /** Null when there was no earlier reading to estimate from. */
  estimatedMinor: string | null;
  cutoffAt: string;
}

/** GET .../liquidity-accounts/:accountId/snapshots, newest first. */
export interface LiquiditySnapshotsPage {
  data: LiquiditySnapshot[];
  pagination: { nextCursor: string | null; hasNextPage: boolean };
}

export interface NewLiquidityAccount {
  connectionId: string;
  currency: string;
  bufferMinor: string;
}

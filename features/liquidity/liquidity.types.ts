export interface LiquidityAccount {
  id: string;
  connection: { id: string; label: string };
  currency: string;
  bufferMinor: string;
  /** The partner's last reported balance; null before the first sync or when the partner has no balance endpoint. */
  latestBalance: {
    reportedMinor: string;
    cutoffAt: string;
    estimatedMinor: string | null;
    estimatedUnexplainedDifferenceMinor: string | null;
  } | null;
  /** Synced within the last 15 minutes. */
  fresh: boolean;
  activeReservedMinor: string;
  /** Paid since the last balance, so not yet reflected in it. */
  consumedSinceMinor: string;
  /** What new payouts can still use: reported, less reserved, spent since and buffer. */
  availableMinor: string | null;
  waitingPayouts: number;
}

/** A rise in the partner's reported balance: money topped up outside the app. */
export interface TopUp {
  id: string;
  seenAt: string;
  amountMinor: string;
  balanceAfterMinor: string;
}

export interface BalancePoint {
  at: string;
  reported: number;
  estimated: number;
}

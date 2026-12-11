export type AccountCode =
  | "CUSTOMER_FUNDS" | "FEES_DEFERRED" | "FEE_INCOME" | "FX_POSITION" | "PARTNER_CLEARING" | "SETTLEMENT_CASH" | "BRANCH_CASH";
export type PostingSide = "DEBIT" | "CREDIT";
export type LedgerEvent = "COLLECTION_SUCCEEDED" | "PAYOUT_SUCCEEDED" | "SETTLEMENT_RECEIVED" | "SETTLEMENT_PAID" | "CASH_PAID_OUT";

export interface LedgerAccount {
  id: string;
  code: AccountCode;
  currency: string;
  connection: { id: string; label: string } | null;
  branch: { id: string; name: string } | null;
  normalSide: PostingSide;
  balanceMinor: string;
  /** Open position, never to be presented as an asset or liability. */
  workingPosition: boolean;
}

export interface LedgerPosting {
  id: string;
  side: PostingSide;
  amountMinor: string;
  currency: string;
  eventType: LedgerEvent;
  occurredAt: string;
  transfer: { id: string; reference: string } | null;
}

export interface LedgerSummary {
  currency: string;
  customerFundsAwaitingPayoutMinor: string;
  /** Fee income since the start of this UTC calendar month. */
  feeIncomeThisMonthMinor: string;
}

interface PageInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface LedgerAccountsPage {
  data: LedgerAccount[];
  pagination: PageInfo;
}

export interface LedgerPostingsPage {
  data: LedgerPosting[];
  pagination: { limit: number; nextCursor: string | null; hasNextPage: boolean };
}

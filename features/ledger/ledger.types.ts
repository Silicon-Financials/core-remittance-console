export type AccountCode =
  | "CUSTOMER_FUNDS" | "FEES_DEFERRED" | "FEE_INCOME" | "FX_POSITION" | "PARTNER_CLEARING" | "SETTLEMENT_CASH" | "BRANCH_CASH";
export type LedgerEnvironment = "LIVE" | "SANDBOX";
export type PostingSide = "DEBIT" | "CREDIT";
export type LedgerEvent = "COLLECTION_SUCCEEDED" | "PAYOUT_SUCCEEDED" | "SETTLEMENT_RECEIVED" | "SETTLEMENT_PAID" | "CASH_PAID_OUT";

export interface LedgerAccount {
  id: string;
  code: AccountCode;
  environment: LedgerEnvironment;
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
  customerFundsMinor: string;
  /** Customer funds at the end of each of the last 14 days, in major units. */
  dailyCustomerFunds: number[];
  feeIncomeMonthMinor: string;
  /** Fee income per day, last 14 days, in major units. */
  dailyFeeIncome: number[];
  openClearingMinor: string;
  journalCount: number;
  totalDebitsMinor: string;
  totalCreditsMinor: string;
}

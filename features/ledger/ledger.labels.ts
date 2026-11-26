import type { AccountCode, LedgerEvent } from "./ledger.types";

export const ACCOUNT: Record<AccountCode, { name: string; meaning: string }> = {
  CUSTOMER_FUNDS: { name: "Customer funds", meaning: "Collected from customers, not yet paid out" },
  FEES_DEFERRED: { name: "Fees held", meaning: "Fees on transfers that are not paid out yet" },
  FEE_INCOME: { name: "Fee income", meaning: "Fees earned on completed transfers" },
  FX_POSITION: { name: "FX position", meaning: "Currency bought and sold across transfers" },
  PARTNER_CLEARING: { name: "Partner clearing", meaning: "Owed between you and a partner until settled" },
  SETTLEMENT_CASH: { name: "Settlement cash", meaning: "Paid to or received from partners in settlement" },
  BRANCH_CASH: { name: "Branch cash paid out", meaning: "Cash handed over at a branch. Not cash in the till" },
};

// Ordered for reading: whose money it is first, then earnings, then what is still moving.
export const ACCOUNT_GROUPS: { label: string; note?: string; tone: string; codes: AccountCode[] }[] = [
  { label: "Customer money", tone: "bg-indigo-500", codes: ["CUSTOMER_FUNDS", "FEES_DEFERRED"] },
  { label: "Earnings", tone: "bg-emerald-500", codes: ["FEE_INCOME"] },
  { label: "Open positions", note: "Working figures until settled, not assets or liabilities", tone: "bg-amber-500", codes: ["PARTNER_CLEARING", "FX_POSITION", "BRANCH_CASH"] },
  { label: "Settlement", tone: "bg-sky-500", codes: ["SETTLEMENT_CASH"] },
];

export const LEDGER_EVENT: Record<LedgerEvent, string> = {
  COLLECTION_SUCCEEDED: "Collection received",
  PAYOUT_SUCCEEDED: "Payout completed",
  SETTLEMENT_RECEIVED: "Settlement received",
  SETTLEMENT_PAID: "Settlement paid",
  CASH_PAID_OUT: "Cash paid at branch",
};

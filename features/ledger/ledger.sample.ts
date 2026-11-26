import type { AccountCode, LedgerAccount, LedgerEnvironment, LedgerEvent, LedgerPosting, LedgerSummary } from "./ledger.types";

// Stand-in until the ledger slice is wired; delete with it.
const NOW = Date.UTC(2026, 10, 25, 15);
const HOUR = 3_600_000;
export const LEDGER_CURRENCIES = ["GMD", "GBP", "EUR", "USD", "XOF"];

const NORMAL_SIDE: Record<AccountCode, "DEBIT" | "CREDIT"> = {
  PARTNER_CLEARING: "DEBIT", CUSTOMER_FUNDS: "CREDIT", FEES_DEFERRED: "CREDIT", FEE_INCOME: "CREDIT",
  FX_POSITION: "DEBIT", SETTLEMENT_CASH: "DEBIT", BRANCH_CASH: "CREDIT",
};
const WORKING: AccountCode[] = ["PARTNER_CLEARING", "FX_POSITION", "BRANCH_CASH"];
const SHARED: AccountCode[] = ["CUSTOMER_FUNDS", "FEES_DEFERRED", "FEE_INCOME", "FX_POSITION", "SETTLEMENT_CASH"];
const CONNECTIONS = [{ id: "conn-wave", label: "Wave wallet" }, { id: "conn-trust", label: "Trust Bank" }];
const BRANCHES = [{ id: "branch-1", name: "Banjul" }, { id: "branch-2", name: "Serekunda" }];

const account = (
  environment: LedgerEnvironment, code: AccountCode, currency: string, seed: number,
  owner: { connection?: LedgerAccount["connection"]; branch?: LedgerAccount["branch"] } = {},
): LedgerAccount => ({
  id: `${environment}-${code}-${currency}-${owner.connection?.id ?? owner.branch?.id ?? "shared"}`,
  code, environment, currency,
  connection: owner.connection ?? null,
  branch: owner.branch ?? null,
  normalSide: NORMAL_SIDE[code],
  balanceMinor: String(180_000 + ((seed * 7_919_311) % 48_000_000)),
  workingPosition: WORKING.includes(code),
});

const buildAccounts = (environment: LedgerEnvironment): LedgerAccount[] => {
  const accounts: LedgerAccount[] = [];
  LEDGER_CURRENCIES.forEach((currency, place) => {
    SHARED.forEach((code, index) => accounts.push(account(environment, code, currency, place * 10 + index + (environment === "LIVE" ? 50 : 0))));
    // Partner clearing and branch cash exist in the sandbox only.
    if (environment === "LIVE") return;
    CONNECTIONS.forEach((connection, index) => accounts.push(account(environment, "PARTNER_CLEARING", currency, place * 7 + index + 3, { connection })));
    if (currency !== "GMD") return;
    BRANCHES.forEach((branch, index) => accounts.push(account(environment, "BRANCH_CASH", currency, index + 31, { branch })));
  });
  return accounts;
};

export const SAMPLE_LEDGER_ACCOUNTS = [...buildAccounts("SANDBOX"), ...buildAccounts("LIVE")];

const EVENTS: Record<AccountCode, LedgerEvent[]> = {
  CUSTOMER_FUNDS: ["COLLECTION_SUCCEEDED", "PAYOUT_SUCCEEDED"],
  FEES_DEFERRED: ["COLLECTION_SUCCEEDED", "PAYOUT_SUCCEEDED"],
  FEE_INCOME: ["PAYOUT_SUCCEEDED"],
  FX_POSITION: ["PAYOUT_SUCCEEDED", "CASH_PAID_OUT"],
  PARTNER_CLEARING: ["COLLECTION_SUCCEEDED", "PAYOUT_SUCCEEDED", "SETTLEMENT_RECEIVED"],
  SETTLEMENT_CASH: ["SETTLEMENT_RECEIVED", "SETTLEMENT_PAID"],
  BRANCH_CASH: ["CASH_PAID_OUT"],
};
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

export const sampleAccountPostings = (ledgerAccount: LedgerAccount, page: number): LedgerPosting[] =>
  Array.from({ length: 12 }, (_, offset) => {
    const index = page * 12 + offset;
    const eventType = EVENTS[ledgerAccount.code][index % EVENTS[ledgerAccount.code].length];
    const isSettlement = eventType === "SETTLEMENT_RECEIVED" || eventType === "SETTLEMENT_PAID";
    let reference = "";
    for (let place = 0; place < 12; place += 1) reference += ALPHABET[(index * 13 + place * 5 + place * index) % 32];
    return {
      id: `${ledgerAccount.id}-posting-${index}`,
      side: index % 3 === 1 ? "DEBIT" : "CREDIT",
      amountMinor: String(25_000 + ((index * 1_337_011) % 2_400_000)),
      currency: ledgerAccount.currency,
      eventType,
      occurredAt: new Date(NOW - (index * 2.7 + 0.4) * HOUR).toISOString(),
      transfer: isSettlement ? null : { id: `transfer-${index}`, reference },
    };
  });

/** Pages beyond this have no more postings, so "Show older" stops. */
export const SAMPLE_POSTING_PAGES = 3;

// Sample figures sized to each currency's value.
const SUMMARY_SCALE: Record<string, number> = { XOF: 10, GMD: 1 };

// The API will aggregate these; summing sample rows keeps the page consistent until then.
const balanceOf = (environment: LedgerEnvironment, currency: string, code: AccountCode) =>
  SAMPLE_LEDGER_ACCOUNTS.filter((row) => row.environment === environment && row.currency === currency && row.code === code)
    .reduce((sum, row) => sum + BigInt(row.balanceMinor), BigInt(0))
    .toString();

export const sampleLedgerSummary = (environment: LedgerEnvironment, currency: string): LedgerSummary => {
  const scale = SUMMARY_SCALE[currency] ?? 0.02;
  const minor = (major: number) => String(Math.round(major * scale) * 100);
  return {
    customerFundsMinor: balanceOf(environment, currency, "CUSTOMER_FUNDS"),
    dailyCustomerFunds: [1.52, 1.61, 1.58, 1.66, 1.71, 1.63, 1.69, 1.74, 1.72, 1.79, 1.81, 1.77, 1.83, 1.84].map((value) => value * 1_000_000 * scale),
    feeIncomeMonthMinor: balanceOf(environment, currency, "FEE_INCOME"),
    dailyFeeIncome: [2.8, 3.4, 3.1, 4.2, 3.6, 2.4, 2.1, 3.9, 4.6, 3.8, 3.5, 4.9, 4.1, 3.7].map((value) => value * 1_000 * scale),
    openClearingMinor: balanceOf(environment, currency, "PARTNER_CLEARING"),
    journalCount: 1_284,
    totalDebitsMinor: minor(28_406_115),
    totalCreditsMinor: minor(28_406_115),
  };
};

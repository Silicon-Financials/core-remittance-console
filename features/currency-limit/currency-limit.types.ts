/** Per-customer caps in one send currency, over rolling windows, across every corridor that sends in it. */
export interface CurrencyLimit {
  id: string;
  sendCurrency: string;
  max24hMinor: string;
  max30dMinor: string;
  createdAt: string;
  updatedAt: string;
}

/** One send currency the bureau uses: a corridor sends in it, or it already has caps. */
export interface CurrencyCap {
  sendCurrency: string;
  /** Null until caps are set; no one can be quoted in the currency before then. */
  limit: CurrencyLimit | null;
  corridorCount: number;
  /** The largest per-transfer maximum among its corridors; null when no corridor sends in it. */
  largestMaxSendMinor: string | null;
}

/** GET /ops/tenants/:tenantId/currency-limits */
export interface CurrencyCapsPage {
  data: CurrencyCap[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

export interface CurrencyCapsParams {
  page: number;
  limit: number;
}

/** PUT /ops/tenants/:tenantId/currency-limits/:currency. Amounts are minor units as digit strings. */
export interface CurrencyLimitInput {
  max24hMinor: string;
  max30dMinor: string;
}

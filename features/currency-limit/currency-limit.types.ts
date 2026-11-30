import type { Corridor } from "@/features/corridor/corridor.types";

/** Per-customer caps in one send currency, over rolling windows, across every corridor in it. */
export interface CurrencyLimit {
  id: string;
  sendCurrency: string;
  max24hMinor: string;
  max30dMinor: string;
  createdAt: string;
  updatedAt: string;
}

/** One send currency the bureau quotes in, with its caps if set. */
export interface CurrencyCap {
  currency: string;
  limit: CurrencyLimit | null;
  corridors: Corridor[];
}

import type { TenantRole } from "@/components/app-shell/shell.types";
import type { Corridor } from "@/features/corridor/corridor.types";
import type { CurrencyCap, CurrencyLimit } from "./currency-limit.types";

// Mirrors the API: finance reads the caps; only admins set them.
export const canEditLimits = (role: TenantRole) => role === "ADMIN";

/** Every currency a corridor sends in, plus any capped currency no corridor uses any more. */
export const capsByCurrency = (corridors: Corridor[], limits: CurrencyLimit[]): CurrencyCap[] => {
  const currencies = [...new Set([...corridors.map((corridor) => corridor.sendCurrency), ...limits.map((limit) => limit.sendCurrency)])];
  return currencies.sort().map((currency) => ({
    currency,
    limit: limits.find((limit) => limit.sendCurrency === currency) ?? null,
    corridors: corridors.filter((corridor) => corridor.sendCurrency === currency),
  }));
};

/** Same checks as the API's setCurrencyLimitSchema; null when the pair is valid. */
export const limitProblem = (max24hMinor: bigint | null, max30dMinor: bigint | null): string | null => {
  if (max24hMinor === null || max30dMinor === null) return "Enter both caps as amounts, e.g. 2000 or 2000.50.";
  if (max24hMinor === BigInt(0)) return "The 24-hour cap must be more than zero.";
  if (max24hMinor > max30dMinor) return "The 30-day cap can’t be lower than the 24-hour cap.";
  return null;
};

// Quoting refuses any amount above the 24-hour cap, so a larger corridor maximum can never be reached.
export const corridorsAboveCap = (corridors: Corridor[], max24hMinor: bigint): Corridor[] =>
  corridors.filter((corridor) => BigInt(corridor.maxSendMinor) > max24hMinor);

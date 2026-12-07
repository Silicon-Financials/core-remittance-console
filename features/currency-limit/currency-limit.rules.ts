import type { TenantRole } from "@/components/app-shell/shell.types";

// Mirrors the API: finance reads the caps; only admins set them.
export const canEditLimits = (role: TenantRole) => role === "ADMIN";

const MAX_CAP_MINOR = BigInt("999999999999999");

/** Same checks as the API's setCurrencyLimitSchema; null when the pair is valid. */
export const limitProblem = (max24hMinor: bigint | null, max30dMinor: bigint | null): string | null => {
  if (max24hMinor === null || max30dMinor === null) return "Enter both caps as amounts, e.g. 2000 or 2000.50.";
  if (max24hMinor > MAX_CAP_MINOR || max30dMinor > MAX_CAP_MINOR) return "One or both caps are too large. Enter smaller amounts.";
  if (max24hMinor === BigInt(0)) return "The 24-hour cap must be more than zero.";
  if (max24hMinor > max30dMinor) return "The 30-day cap can’t be lower than the 24-hour cap.";
  return null;
};

// Quoting refuses any amount above the 24-hour cap, so a larger corridor maximum can never be reached.
export const isCapBelowLargestTransfer = (max24hMinor: bigint, largestMaxSendMinor: string | null): boolean => {
  if (largestMaxSendMinor === null) return false;
  return BigInt(largestMaxSendMinor) > max24hMinor;
};

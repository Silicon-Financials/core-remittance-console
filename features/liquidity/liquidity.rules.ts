import type { TenantRole } from "@/components/app-shell/shell.types";

import type { LiquidityAccount } from "./liquidity.types";

// Mirrors the API: only admins add accounts or change the safety buffer.
export const canManageLiquidity = (role: TenantRole) => role === "ADMIN";

/** The API's availableMinor, floored at zero: spending into the buffer can take it negative. Null until the first sync. */
export const availableToPayOut = (account: LiquidityAccount): string | null => {
  if (account.availableMinor === null) return null;
  if (account.availableMinor.startsWith("-")) return "0";
  return account.availableMinor;
};

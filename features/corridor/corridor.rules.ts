import type { TenantRole } from "@/components/app-shell/shell.types";
import type { CorridorState } from "./corridor.types";

// Mirrors the API: finance reads corridors to price them; only admins change them.
export const canEditCorridors = (role: TenantRole) => role === "ADMIN";

// Every corridor has The Gambia and the dalasi at one end; the direction says which.
export const HOME = { country: "GM", currency: "GMD" } as const;

/** The countries a new corridor can connect The Gambia to, and the currency each starts with. */
export const COUNTRY_CURRENCY: Record<string, string> = { GB: "GBP", US: "USD", SE: "SEK", DE: "EUR", ES: "EUR", SN: "XOF" };

/** The quoting switch and its routes only. A customer's quote also needs an active price. */
export const corridorState = (quotingEnabled: boolean, enabledRouteCount: number): CorridorState => {
  if (!quotingEnabled) return "OFF";
  if (enabledRouteCount > 0) return "QUOTING";
  return "NO_ROUTE";
};

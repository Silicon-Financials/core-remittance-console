import type { TenantRole } from "@/components/app-shell/shell.types";
import type { CorridorState } from "./corridor.types";

// Mirrors the API: finance reads corridors to price them; only admins change them.
export const canEditCorridors = (role: TenantRole) => role === "ADMIN";

// This release: every corridor brings money into The Gambia and pays out in dalasi.
export const CORRIDOR_DESTINATION = { direction: "INBOUND", destinationCountry: "GM", receiveCurrency: "GMD" } as const;

/** The countries a new corridor can take money from, and the send currency each starts with. */
export const ORIGIN_CURRENCY: Record<string, string> = { GB: "GBP", US: "USD", SE: "SEK", DE: "EUR", ES: "EUR" };

/** The quoting switch and its routes only. A customer's quote also needs an active price. */
export const corridorState = (quotingEnabled: boolean, enabledRouteCount: number): CorridorState => {
  if (!quotingEnabled) return "OFF";
  if (enabledRouteCount > 0) return "QUOTING";
  return "NO_ROUTE";
};

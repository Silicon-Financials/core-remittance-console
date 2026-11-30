import type { TenantRole } from "@/components/app-shell/shell.types";
import type { CorridorRoute, CorridorState } from "./corridor.types";

// Mirrors the API: finance reads corridors to price them; only admins change them.
export const canEditCorridors = (role: TenantRole) => role === "ADMIN";

export const corridorState = (quotingEnabled: boolean, routes: CorridorRoute[]): CorridorState => {
  if (!quotingEnabled) return "OFF";
  if (routes.some((route) => route.enabled)) return "LIVE";
  return "NO_ROUTE";
};

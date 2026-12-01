import type { Bureau } from "./bureau.types";

/** Derived for the list and filters: the one word that says where a bureau stands. */
export type BureauStanding = "LIVE" | "READY" | "IN_REVIEW" | "SETTING_UP" | "SUSPENDED";

export const bureauStanding = (bureau: Bureau): BureauStanding => {
  if (bureau.status === "SUSPENDED") return "SUSPENDED";
  if (bureau.liveEnabled) return "LIVE";
  if (bureau.kybStatus === "APPROVED") return "READY";
  if (bureau.kybStatus === "PENDING_REVIEW") return "IN_REVIEW";
  return "SETTING_UP";
};

// Mirrors setTenantLive: the API refuses to go live until verification is approved.
export const canGoLive = (bureau: Bureau) => bureau.status === "ACTIVE" && bureau.kybStatus === "APPROVED" && !bureau.liveEnabled;

// Same rule as the API's routingKey: these appear in URLs and app configuration.
const ROUTING_KEY = /^[a-z0-9-]{3,50}$/;

/** A name to a starting slug, e.g. "Kairaba Express Ltd" to "kairaba-express-ltd". */
export const slugFrom = (name: string) =>
  name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

/** Same checks as provisionTenantSchema, plus a slug already in use; null when ready. */
export const newBureauProblem = (input: { name: string; slug: string; adminEmail: string }, bureaus: Bureau[]): string | null => {
  const nameLength = input.name.trim().length;
  if (nameLength < 2 || nameLength > 120) return "Name: 2 to 120 characters.";
  if (!ROUTING_KEY.test(input.slug)) return "Short name: 3 to 50 lowercase letters, digits or dashes.";
  if (bureaus.some((bureau) => bureau.slug === input.slug)) return "Another bureau already uses this short name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.adminEmail.trim())) return "Enter the first admin’s email address.";
  return null;
};

export const appKeyProblem = (appKey: string, name: string): string | null => {
  if (!ROUTING_KEY.test(appKey)) return "App key: 3 to 50 lowercase letters, digits or dashes.";
  const nameLength = name.trim().length;
  if (nameLength < 2 || nameLength > 120) return "Name: 2 to 120 characters.";
  return null;
};

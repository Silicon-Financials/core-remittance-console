import type { CorridorRoute, Corridor, PayoutMethod } from "@/features/corridor/corridor.types";
import type { NextActionKind, PartnerConnection, PartnerState } from "./partner.types";

/** What still stops the partner from carrying transfers, in plain words. */
export const missingSetup = (partner: PartnerConnection): string[] => {
  const missing: string[] = [];
  const lacksKeys = partner.needsCredentials && !partner.hasCredentials;
  const lacksWebhook = partner.needsWebhookSecret && !partner.hasWebhookSecret;
  if (lacksKeys || lacksWebhook) missing.push("Connection details");
  // The API refuses to turn on a route until one of these is set.
  if (!partner.payoutPrefunded && partner.settlementCycleDays === null) missing.push("Settlement terms");
  return missing;
};

export const partnerState = (partner: PartnerConnection): PartnerState => {
  if (missingSetup(partner).length > 0) return "SETUP_NEEDED";
  if (partner.status === "DISABLED") return "PAUSED";
  return "ACTIVE";
};

const NEXT_ACTION: Record<NextActionKind, string> = {
  CONTACT: "Contact Gomindz",
  FINISH_SETUP: "Finish setup",
  ADD_SETTLEMENT: "Add settlement terms",
  TURN_ON: "Turn on",
};

/** The one thing the bureau can do about a partner that isn't working, with why; null when nothing is needed. */
export const nextAction = (partner: PartnerConnection): { kind: NextActionKind; label: string; reason: string } | null => {
  const state = partnerState(partner);
  const missing = missingSetup(partner);
  const isOurs = partner.managedBy === "TENANT";
  let kind: NextActionKind | null = null;
  let reason = "";

  // A failure on the partner's side, or an account Gomindz manages: only Gomindz can fix it.
  if (partner.lastIssue) {
    kind = "CONTACT";
    reason = partner.lastIssue.summary;
  } else if (state === "SETUP_NEEDED" && !isOurs) {
    kind = "CONTACT";
    reason = "Gomindz is finishing the setup";
  } else if (state === "PAUSED" && !isOurs) {
    kind = "CONTACT";
    reason = "Paused by Gomindz";
  } else if (state === "SETUP_NEEDED" && missing.length === 1 && missing[0] === "Settlement terms") {
    kind = "ADD_SETTLEMENT";
    reason = "Settlement terms aren’t agreed yet";
  } else if (state === "SETUP_NEEDED") {
    kind = "FINISH_SETUP";
    reason = `Missing ${missing.join(" and ").toLowerCase()}`;
  } else if (state === "PAUSED") {
    kind = "TURN_ON";
    reason = "Paused, so no transfers use it";
  }

  if (kind === null) return null;
  return { kind, label: NEXT_ACTION[kind], reason };
};

/** Where a partner is used, from the corridor routes; the API doesn't serve this per partner yet. */
export const partnerUsage = (partnerId: string, corridors: Corridor[], routesOf: (corridorId: string) => CorridorRoute[]) => {
  const countries: string[] = [];
  const payoutMethods: PayoutMethod[] = [];
  for (const corridor of corridors) {
    for (const route of routesOf(corridor.id)) {
      if (route.collectionConnection.id === partnerId && !countries.includes(corridor.originCountry)) countries.push(corridor.originCountry);
      if (route.payoutConnection?.id === partnerId && !payoutMethods.includes(route.payoutMethod)) payoutMethods.push(route.payoutMethod);
    }
  }
  return { countries, payoutMethods };
};

export type PartnerUsage = ReturnType<typeof partnerUsage>;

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

export interface PartnerAction {
  /** Null when only Gomindz can act, so the reason shows with no button. */
  kind: NextActionKind | null;
  reason: string;
}

/** Why a partner isn't working and the one thing the bureau can do about it; null when nothing is needed. */
export const nextAction = (partner: PartnerConnection): PartnerAction | null => {
  const state = partnerState(partner);
  if (state === "ACTIVE") return null;

  // Gomindz runs this account, so the bureau has nothing to press.
  if (partner.managedBy === "PLATFORM") {
    if (state === "SETUP_NEEDED") return { kind: null, reason: "Gomindz is finishing the setup" };
    return { kind: null, reason: "Paused by Gomindz" };
  }

  if (state === "PAUSED") return { kind: "TURN_ON", reason: "Paused, so no new transfers use it" };

  const missing = missingSetup(partner);
  if (missing.length === 1 && missing[0] === "Settlement terms") {
    return { kind: "ADD_SETTLEMENT", reason: "Settlement terms aren’t agreed yet" };
  }
  return { kind: "FINISH_SETUP", reason: `Missing ${missing.join(" and ").toLowerCase()}` };
};

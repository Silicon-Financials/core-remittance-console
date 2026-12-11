import { PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { ConfiguredUsage, NextActionKind, PartnerState } from "./partner.types";

export const PARTNER_STATE: Record<PartnerState, { label: string; tone: string; dot: string }> = {
  ACTIVE: { label: "Active", tone: "bg-success text-success-foreground", dot: "bg-emerald-500" },
  SETUP_NEEDED: { label: "Setup needed", tone: "bg-warning text-warning-foreground", dot: "bg-amber-500" },
  PAUSED: { label: "Paused", tone: "bg-neutral text-neutral-foreground", dot: "bg-muted-foreground/50" },
};

export const NEXT_ACTION: Record<NextActionKind, string> = {
  FINISH_SETUP: "Finish setup",
  ADD_SETTLEMENT: "Add settlement terms",
  TURN_ON: "Turn on",
};

/** Settlement terms as a sentence a bureau person reads, not a field name. */
export const settlementSentence = (settlementCycleDays: number | null): string => {
  if (settlementCycleDays === null) return "Settlement terms not agreed yet";
  if (settlementCycleDays === 0) return "Settles the same day";
  if (settlementCycleDays === 1) return "Settles the day after each transfer";
  return `Settles ${settlementCycleDays} days after each transfer`;
};

export type PayoutFunding = "ADVANCE" | "LATER";

export const PAYOUT_FUNDING: Record<PayoutFunding, { label: string; detail: string; short: string }> = {
  ADVANCE: { label: "Fund in advance", detail: "Payouts use a balance you top up with this partner beforehand.", short: "Payouts funded in advance" },
  LATER: { label: "Settle later", detail: "The partner pays out first and you reimburse them on the settlement terms.", short: "Payouts settled later" },
};

export const NOT_IN_USE = "Not in use yet";

/** The directory's short labels: "Collects", "Pays out", both, or "Not in use yet". */
export const usageLabels = (usage: ConfiguredUsage): string[] => {
  const labels: string[] = [];
  if (usage.collectsFrom.length > 0) labels.push("Collects");
  if (usage.paysOutBy.length > 0) labels.push("Pays out");
  if (labels.length === 0) labels.push(NOT_IN_USE);
  return labels;
};

const listOf = new Intl.ListFormat("en", { type: "conjunction" });

/** Worded as "set up to", never "collects": a route that is off still counts, so this can't promise payments work. */
export const usageSentences = (usage: ConfiguredUsage): string[] => {
  const sentences: string[] = [];
  if (usage.collectsFrom.length > 0) {
    const countries = usage.collectsFrom.map((country) => COUNTRY_NAME[country] ?? country);
    sentences.push(`Set up to collect from ${listOf.format(countries)}`);
  }
  if (usage.paysOutBy.length > 0) {
    const methods = usage.paysOutBy.map((method) => PAYOUT_METHOD[method].toLowerCase());
    sentences.push(`Set up to pay out by ${listOf.format(methods)}`);
  }
  if (sentences.length === 0) sentences.push("Not set up on any route yet");
  return sentences;
};

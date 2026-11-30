import { PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { PartnerUsage } from "./partner.rules";
import type { PartnerRole, PartnerState } from "./partner.types";

export const PARTNER_STATE: Record<PartnerState, { label: string; tone: string; dot: string }> = {
  ACTIVE: { label: "Active", tone: "bg-success text-success-foreground", dot: "bg-emerald-500" },
  SETUP_NEEDED: { label: "Setup needed", tone: "bg-warning text-warning-foreground", dot: "bg-amber-500" },
  PAUSED: { label: "Paused", tone: "bg-neutral text-neutral-foreground", dot: "bg-muted-foreground/50" },
};

export const PARTNER_ROLE: Record<PartnerRole, { heading: string; verb: string; tile: string }> = {
  COLLECTS: { heading: "Collect money from senders", verb: "Collects", tile: "bg-primary/10 text-primary" },
  PAYS_OUT: { heading: "Pay out in The Gambia", verb: "Pays out", tile: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" },
};

/** Settlement terms as a sentence a bureau person reads, not a field name. */
export const settlementSentence = (payoutPrefunded: boolean, settlementCycleDays: number | null): string => {
  if (payoutPrefunded) return "You top up your balance in advance";
  if (settlementCycleDays === null) return "Settlement terms not agreed yet";
  if (settlementCycleDays === 0) return "Settles the same day";
  if (settlementCycleDays === 1) return "Settles the day after each transfer";
  return `Settles ${settlementCycleDays} days after each transfer`;
};

/** One line on where the partner works, e.g. "Collects from United Kingdom and United States". */
export const purposeLine = (role: PartnerRole, usage: PartnerUsage): string => {
  if (role === "COLLECTS") {
    const countries = usage.countries.map((country) => COUNTRY_NAME[country] ?? country);
    if (countries.length === 0) return "Not used by a corridor yet";
    return `Collects from ${countries.join(" and ")}`;
  }
  const methods = usage.payoutMethods.map((method) => PAYOUT_METHOD[method].toLowerCase());
  if (methods.length === 0) return "Not used by a corridor yet";
  return `Pays out to ${methods.join(" and ")}`;
};

"use client";

import { useState } from "react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { NEXT_ACTION, settlementSentence, usageSentences } from "@/features/partner/partner.labels";
import { nextAction } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerRow } from "@/features/partner/partner.types";
import { PayoutFunding } from "./payout-funding";

// The API takes 0 to 90 days; these cover the terms partners actually offer.
const SETTLEMENT_DAYS: Record<string, string> = {
  "0": "Same day",
  "1": "1 day after each transfer",
  "2": "2 days after",
  "3": "3 days after",
  "5": "5 days after",
  "7": "7 days after",
  "14": "14 days after",
  "30": "30 days after",
};

interface PartnerOverviewProps {
  partner: PartnerRow;
  isSaving: boolean;
  onAction: (partner: PartnerRow, kind: NextActionKind) => void;
  onSaveTerms: (partner: PartnerRow, settlementCycleDays: number) => void;
}

export function PartnerOverview({ partner, isSaving, onAction, onSaveTerms }: PartnerOverviewProps) {
  const saved = partner.settlementCycleDays === null ? "" : String(partner.settlementCycleDays);
  const [days, setDays] = useState(saved);
  const action = nextAction(partner);
  // Settlement is set just below, so that case needs no button of its own.
  const buttonKind = action && action.kind !== "ADD_SETTLEMENT" ? action.kind : null;
  const canSetTerms = partner.managedBy === "TENANT";
  const usage = partner.configuredUsage;

  // A saved term outside the presets still has to show as the selected one.
  const options = { ...SETTLEMENT_DAYS };
  if (saved !== "" && !(saved in options)) options[saved] = `${saved} days after`;

  return (
    <div className="flex flex-col gap-6">
      {action && (
        <div className="flex items-center gap-3 rounded-xl bg-warning px-4 py-3 text-warning-foreground">
          <span className="min-w-0 flex-1 text-[13px] font-medium">{action.reason}</span>
          {buttonKind && <Button size="sm" variant="outline" disabled={isSaving} onClick={() => onAction(partner, buttonKind)}>{NEXT_ACTION[buttonKind]}</Button>}
        </div>
      )}

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Configured usage</h3>
        {usageSentences(usage).map((sentence) => <p key={sentence} className="text-sm">{sentence}</p>)}
        {usage.collectsFrom.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {usage.collectsFrom.map((country) => (
              <li key={country} className="flex items-center gap-1.5 rounded-full border py-1 ps-1 pe-2.5 text-xs">
                <CountryFlag country={country} className="size-4" />{COUNTRY_NAME[country] ?? country}
              </li>
            ))}
          </ul>
        )}
        {usage.paysOutBy.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {usage.paysOutBy.map((method) => <li key={method} className="rounded-full border px-2.5 py-1 text-xs">{PAYOUT_METHOD[method]}</li>)}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">From the routes on your corridors that name this partner, whether they are on or off.</p>
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Settlement</h3>
        {!canSetTerms && <p className="text-sm">{settlementSentence(partner.settlementCycleDays)}</p>}
        {!canSetTerms && partner.managedBy === "PLATFORM" && <p className="text-xs text-muted-foreground">Agreed through Gomindz. Contact them to change it.</p>}
        {canSetTerms && (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] text-muted-foreground">When you and {partner.label} settle up for collections and settle-later payouts, as agreed with them. Routes can’t be turned on with this partner until it’s set.</p>
            <div className="flex gap-2">
              <Select value={days} items={options} disabled={isSaving} onValueChange={(next) => next !== null && setDays(next)}>
                <SelectTrigger aria-label="Settlement terms" className="w-full"><SelectValue placeholder="Choose terms" /></SelectTrigger>
                <SelectContent>
                  {Object.entries(options).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
              {days !== saved && <Button disabled={isSaving} onClick={() => onSaveTerms(partner, Number(days))}>Save</Button>}
            </div>
          </div>
        )}
      </section>

      <PayoutFunding partner={partner} />
    </div>
  );
}

"use client";

import { useState } from "react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { purposeLine, settlementSentence } from "@/features/partner/partner.labels";
import { nextAction, type PartnerUsage } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerConnection } from "@/features/partner/partner.types";
import { toast } from "@/lib/toast";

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
  partner: PartnerConnection;
  usage: PartnerUsage;
  onAction: (partner: PartnerConnection, kind: NextActionKind) => void;
}

export function PartnerOverview({ partner, usage, onAction }: PartnerOverviewProps) {
  const saved = partner.settlementCycleDays === null ? "" : String(partner.settlementCycleDays);
  const [days, setDays] = useState(saved);
  const action = nextAction(partner);
  const canSetTerms = partner.managedBy === "TENANT" && !partner.payoutPrefunded;

  return (
    <div className="flex flex-col gap-6">
      {action && (
        <div className="flex items-center gap-3 rounded-xl bg-warning px-4 py-3 text-warning-foreground">
          <span className="min-w-0 flex-1 text-[13px] font-medium">{action.reason}</span>
          {action.kind !== "ADD_SETTLEMENT" && <Button size="sm" variant="outline" onClick={() => onAction(partner, action.kind)}>{action.label}</Button>}
        </div>
      )}

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">What it does</h3>
        <p className="text-sm">{purposeLine(partner.roles[0], usage)}</p>
        {usage.countries.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {usage.countries.map((country) => (
              <li key={country} className="flex items-center gap-1.5 rounded-full border py-1 ps-1 pe-2.5 text-xs">
                <CountryFlag country={country} className="size-4" />{COUNTRY_NAME[country] ?? country}
              </li>
            ))}
          </ul>
        )}
        {usage.payoutMethods.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {usage.payoutMethods.map((method) => <li key={method} className="rounded-full border px-2.5 py-1 text-xs">{PAYOUT_METHOD[method]}</li>)}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Settlement</h3>
        {!canSetTerms && <p className="text-sm">{settlementSentence(partner.payoutPrefunded, partner.settlementCycleDays)}</p>}
        {!canSetTerms && partner.managedBy === "PLATFORM" && <p className="text-xs text-muted-foreground">Agreed through Gomindz. Contact them to change it.</p>}
        {canSetTerms && (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] text-muted-foreground">When you and {partner.label} settle up for each transfer, as agreed with them. Transfers can’t use this partner until it’s set.</p>
            <div className="flex gap-2">
              <Select value={days} items={SETTLEMENT_DAYS} onValueChange={(next) => next !== null && setDays(next)}>
                <SelectTrigger aria-label="Settlement terms" className="w-full"><SelectValue placeholder="Choose terms" /></SelectTrigger>
                <SelectContent>
                  {Object.entries(SETTLEMENT_DAYS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
              {days !== saved && <Button onClick={() => toast("Sample data: nothing was sent")}>Save</Button>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

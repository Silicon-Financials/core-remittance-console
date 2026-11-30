"use client";

import { useState } from "react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { FilterChips } from "@/components/filter-chips";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { PAIR_STATE } from "@/features/pricing/pricing.labels";
import { pairOffer } from "@/features/pricing/pricing.rules";
import { SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PairState, PricePair } from "@/features/pricing/pricing.types";
import { PriceRow } from "./price-row";

interface PriceBoardProps {
  pairs: PricePair[];
  onOpen: (pair: PricePair) => void;
}

/** Every route that can carry a transfer, grouped by corridor, with the price it is quoted at. */
export function PriceBoard({ pairs, onOpen }: PriceBoardProps) {
  const [stateFilter, setStateFilter] = useState<PairState | null>(null);
  const shown = pairs.filter((pair) => stateFilter === null || pairOffer(pair.versions, SAMPLE_PRICING_NOW).state === stateFilter);
  const corridorIds = [...new Set(shown.map((pair) => pair.corridor.id))];

  return (
    <Card className="@container/board gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <h2 className="text-base font-medium">Prices by route</h2>
        <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
          <FilterChips label="Filter by price state" value={stateFilter} options={PAIR_STATE} onChange={setStateFilter} />
        </div>
      </div>
      {shown.length === 0 && <PanelEmpty title="No routes here" detail="Routes are added on the Corridors page; each one gets its own price." />}
      {corridorIds.map((corridorId) => {
        const group = shown.filter((pair) => pair.corridor.id === corridorId);
        const corridor = group[0].corridor;
        return (
          <section key={corridorId} aria-label={COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry} className="border-b last:border-b-0">
            <div className="flex items-center gap-2.5 bg-muted/40 px-5 py-2">
              <CountryFlag country={corridor.originCountry} className="size-5" />
              <span className="text-[13px] font-medium">{COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry}</span>
              <span className="font-mono text-xs text-muted-foreground">{corridor.sendCurrency} → {corridor.receiveCurrency}</span>
            </div>
            <ul className="divide-y">
              {group.map((pair) => <li key={pair.key}><PriceRow pair={pair} onOpen={onOpen} /></li>)}
            </ul>
          </section>
        );
      })}
    </Card>
  );
}

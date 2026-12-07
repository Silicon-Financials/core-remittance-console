import type { ReactNode } from "react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { DIRECTION } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { PriceBoardRow } from "@/features/pricing/pricing.types";
import { PriceRow } from "./price-row";

interface PriceBoardProps {
  routes: PriceBoardRow[];
  onOpen: (route: PriceBoardRow) => void;
  onPublish: (route: PriceBoardRow) => void;
  footer: ReactNode;
}

/** Every configured route, on or off, grouped by corridor, with the price it is quoted at. */
export function PriceBoard({ routes, onOpen, onPublish, footer }: PriceBoardProps) {
  // The API keeps a corridor's routes together, so first-seen order is the page's order.
  const corridorIds = [...new Set(routes.map((route) => route.corridor.id))];

  return (
    <Card className="@container/board gap-0 overflow-hidden py-0">
      <div className="border-b px-5 py-3.5">
        <h2 className="text-base font-medium">Prices by route</h2>
      </div>
      {routes.length === 0 && <PanelEmpty title="No routes yet" detail="Routes are added on the Corridors page; each one gets its own price." />}
      {corridorIds.map((corridorId) => {
        const group = routes.filter((route) => route.corridor.id === corridorId);
        const corridor = group[0].corridor;
        // The group is named for the country at the other end from The Gambia.
        const country = corridor.direction === "INBOUND" ? corridor.originCountry : corridor.destinationCountry;
        const name = COUNTRY_NAME[country] ?? country;
        return (
          <section key={corridorId} aria-label={`${name}, ${DIRECTION[corridor.direction]}`} className="border-b last:border-b-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 bg-muted/40 px-5 py-2">
              <CountryFlag country={country} className="size-5" />
              <span className="text-[13px] font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">
                {DIRECTION[corridor.direction]} · <span className="font-mono">{corridor.sendCurrency} → {corridor.receiveCurrency}</span>
              </span>
            </div>
            <ul className="divide-y">
              {group.map((route) => <li key={route.routeId}><PriceRow route={route} onOpen={onOpen} onPublish={onPublish} /></li>)}
            </ul>
          </section>
        );
      })}
      {footer}
    </Card>
  );
}

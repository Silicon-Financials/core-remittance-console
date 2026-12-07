import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { CORRIDOR_STATE, DIRECTION } from "@/features/corridor/corridor.labels";
import { corridorState } from "@/features/corridor/corridor.rules";
import type { ReactNode } from "react";

import type { CorridorRow } from "@/features/corridor/corridor.types";
import { formatMinor } from "@/lib/money";
import { CountryFlag } from "./country-flag";

const ROW_HEIGHT = 72;

interface CorridorMapProps {
  corridors: CorridorRow[];
  /** Every corridor the bureau has, not only this page. */
  total: number;
  onOpen: (corridor: CorridorRow) => void;
  footer: ReactNode;
}

/** Every corridor into or out of The Gambia, beside the country they all share. */
export function CorridorMap({ corridors, total, onOpen, footer }: CorridorMapProps) {
  return (
    <Card className="@container/map gap-0 overflow-hidden py-0">
      <div className="border-b px-5 py-3.5">
        <h2 className="text-base font-medium">Your corridors</h2>
      </div>
      {corridors.length === 0 && <PanelEmpty title="No corridors yet" detail="Add the first country you take money from or send money to." />}
      <div className="grid @4xl/map:grid-cols-[minmax(0,1fr)_220px]">
        <ul aria-label="Corridors">
          {corridors.map((corridor) => {
            const state = CORRIDOR_STATE[corridorState(corridor.quotingEnabled, corridor.enabledRouteCount)];
            // The row is named for the country at the other end from The Gambia.
            const country = corridor.direction === "INBOUND" ? corridor.originCountry : corridor.destinationCountry;
            return (
              <li key={corridor.id} className="border-b last:border-b-0" style={{ height: ROW_HEIGHT }}>
                <button
                  type="button"
                  onClick={() => onOpen(corridor)}
                  className="grid h-full w-full grid-cols-[auto_minmax(0,1fr)_6.5rem] items-center gap-3 px-5 text-start outline-none hover:bg-muted/40 focus-visible:bg-muted/60 @2xl/map:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.6fr)_6.5rem]"
                >
                  <CountryFlag country={country} className="size-9" />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-medium">{COUNTRY_NAME[country] ?? country}</span>
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      {DIRECTION[corridor.direction]} · <span className="font-mono">{corridor.sendCurrency} → {corridor.receiveCurrency}</span>
                    </span>
                  </span>
                  <span className="hidden text-[13px] leading-tight tabular-nums @2xl/map:block">
                    {formatMinor(corridor.minSendMinor, corridor.sendCurrency)} – {formatMinor(corridor.maxSendMinor, corridor.sendCurrency)}
                    <span className="mt-1 block text-xs text-muted-foreground">Per transfer, in {corridor.sendCurrency}</span>
                  </span>
                  <span className="hidden text-[13px] leading-tight @2xl/map:block">
                    <span className="tabular-nums">{corridor.enabledRouteCount}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">Enabled routes</span>
                  </span>
                  <span className={`justify-self-end rounded-full px-2 py-0.5 text-[11px] font-medium ${state.tone}`}>{state.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="hidden flex-col items-center justify-center gap-3 border-s px-5 py-6 text-center @4xl/map:flex">
          <span className="rounded-full p-2 ring-1 ring-border ring-offset-4 ring-offset-card">
            <CountryFlag country="GM" className="size-14" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium">The Gambia</p>
            <p className="mt-1 text-xs text-muted-foreground">Every corridor starts or ends here</p>
          </div>
          <p className="rounded-full bg-muted px-2.5 py-1 text-xs tabular-nums">{total === 1 ? "1 corridor" : `${total} corridors`}</p>
        </div>
      </div>
      {footer}
    </Card>
  );
}

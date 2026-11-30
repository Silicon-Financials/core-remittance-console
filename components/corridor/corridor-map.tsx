import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { CORRIDOR_STATE } from "@/features/corridor/corridor.labels";
import { corridorState } from "@/features/corridor/corridor.rules";
import type { Corridor, CorridorRoute } from "@/features/corridor/corridor.types";
import { formatMinor } from "@/lib/money";
import { CountryFlag } from "./country-flag";

const ROW_HEIGHT = 72;

interface CorridorMapProps {
  corridors: Corridor[];
  routesOf: (corridorId: string) => CorridorRoute[];
  onOpen: (corridor: Corridor) => void;
}

/** Every corridor into The Gambia, beside the destination they all pay out in. */
export function CorridorMap({ corridors, routesOf, onOpen }: CorridorMapProps) {
  const quotingCount = corridors.filter((corridor) => corridorState(corridor.quotingEnabled, routesOf(corridor.id)) === "LIVE").length;

  return (
    <Card className="@container/map gap-0 overflow-hidden py-0">
      <div className="border-b px-5 py-3.5">
        <h2 className="text-base font-medium">Into The Gambia</h2>
      </div>
      {corridors.length === 0 && <PanelEmpty title="No corridors yet" detail="Add the first country you take money from." />}
      <div className="grid @4xl/map:grid-cols-[minmax(0,1fr)_220px]">
        <ul aria-label="Corridors">
          {corridors.map((corridor) => {
            const routes = routesOf(corridor.id);
            const state = CORRIDOR_STATE[corridorState(corridor.quotingEnabled, routes)];
            const routesOn = routes.filter((route) => route.enabled).length;
            return (
              <li key={corridor.id} className="border-b last:border-b-0" style={{ height: ROW_HEIGHT }}>
                <button
                  type="button"
                  onClick={() => onOpen(corridor)}
                  className="grid h-full w-full grid-cols-[auto_minmax(0,1fr)_6.5rem] items-center gap-3 px-5 text-start outline-none hover:bg-muted/40 focus-visible:bg-muted/60 @2xl/map:grid-cols-[auto_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.6fr)_6.5rem]"
                >
                  <CountryFlag country={corridor.originCountry} className="size-9" />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm font-medium">{COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry}</span>
                    <span className="mt-1 block font-mono text-xs text-muted-foreground">{corridor.sendCurrency} → {corridor.receiveCurrency}</span>
                  </span>
                  <span className="hidden text-[13px] leading-tight tabular-nums @2xl/map:block">
                    {formatMinor(corridor.minSendMinor, corridor.sendCurrency)} – {formatMinor(corridor.maxSendMinor, corridor.sendCurrency)}
                    <span className="mt-1 block text-xs text-muted-foreground">Per transfer</span>
                  </span>
                  <span className="hidden text-[13px] leading-tight @2xl/map:block">
                    <span className="tabular-nums">{routesOn} of {routes.length}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">Routes on</span>
                  </span>
                  <span className={`justify-self-end rounded-full px-2 py-0.5 text-[11px] font-medium ${state.tone}`}>{state.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="hidden flex-col items-center justify-center gap-3 border-s px-5 text-center @4xl/map:flex">
          <span className="rounded-full p-2 ring-1 ring-border ring-offset-4 ring-offset-card">
            <CountryFlag country="GM" className="size-14" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-medium">The Gambia</p>
            <p className="mt-1 text-xs text-muted-foreground">Paid out in GMD</p>
          </div>
          <p className="rounded-full bg-muted px-2.5 py-1 text-xs tabular-nums">{quotingCount} of {corridors.length} quoting</p>
        </div>
      </div>
    </Card>
  );
}

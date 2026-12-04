"use client";

import { useState } from "react";
import { ArrowRightIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import type { CorridorRoute, NewRouteInput } from "@/features/corridor/corridor.types";
import { RouteForm } from "./route-form";

interface RouteListProps {
  routes: CorridorRoute[];
  canEdit: boolean;
  /** The route being turned on right now, while both partners are asked. */
  enablingRouteId: string | null;
  isAddingRoute: boolean;
  onEnable: (route: CorridorRoute) => void;
  onDisable: (route: CorridorRoute) => void;
  /** Calls onAdded once the API has the route, so the form stays open on a failure. */
  onAdd: (input: NewRouteInput, onAdded: () => void) => void;
}

/** Each way money can move through the corridor: how it comes in, and who pays it out. */
export function RouteList({ routes, canEdit, enablingRouteId, isAddingRoute, onEnable, onDisable, onAdd }: RouteListProps) {
  const [isAdding, setAdding] = useState(false);

  const add = (input: NewRouteInput) => onAdd(input, () => setAdding(false));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">Routes</h3>
        {canEdit && !isAdding && <Button variant="ghost" size="sm" onClick={() => setAdding(true)}><PlusIcon />Add route</Button>}
      </div>
      {routes.length === 0 && !isAdding && (
        <p className="rounded-xl border border-dashed px-4 py-5 text-center text-[13px] text-muted-foreground">No routes yet. A corridor needs one on before it can carry a transfer.</p>
      )}
      {routes.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {routes.map((route) => (
            <li key={route.id} className="flex items-center gap-3 px-4 py-3">
              <span className={`size-2 shrink-0 rounded-full ${route.enabled ? "bg-emerald-500" : "bg-muted-foreground/30"}`} />
              <span className="min-w-0 flex-1 leading-tight">
                <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] font-medium">
                  <span className="whitespace-nowrap">{FUNDING_METHOD[route.fundingMethod]}</span>
                  <ArrowRightIcon className="size-3 text-muted-foreground" />
                  <span className="whitespace-nowrap">{PAYOUT_METHOD[route.payoutMethod]}</span>
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground">
                  {route.collectionConnection.label} collects · {route.payoutConnection ? `${route.payoutConnection.label} pays out` : "your branch pays out"}
                </span>
              </span>
              {canEdit && route.enabled && <Button variant="outline" size="sm" onClick={() => onDisable(route)}>Turn off</Button>}
              {canEdit && !route.enabled && (
                <Button variant="outline" size="sm" disabled={enablingRouteId !== null} onClick={() => onEnable(route)}>
                  {enablingRouteId === route.id ? "Checking…" : "Turn on"}
                </Button>
              )}
              {!canEdit && <span className="text-xs text-muted-foreground">{route.enabled ? "On" : "Off"}</span>}
            </li>
          ))}
        </ul>
      )}
      {isAdding && <RouteForm routes={routes} isSaving={isAddingRoute} onAdd={add} onCancel={() => setAdding(false)} />}
    </div>
  );
}

"use client";

import { useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { canEditCorridors } from "@/features/corridor/corridor.rules";
import type { Corridor, CorridorRoute } from "@/features/corridor/corridor.types";
import { minorToInput, parseMinor } from "@/lib/money";
import { toast } from "@/lib/toast";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { CorridorSettings, type CorridorDraft } from "./corridor-settings";
import { CountryFlag } from "./country-flag";
import { RouteList } from "./route-list";

interface CorridorDialogProps {
  corridor: Corridor;
  routes: CorridorRoute[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDisableRoute: (route: CorridorRoute) => void;
}

export function CorridorDialog({ corridor, routes, isOpen, onOpenChange, onDisableRoute }: CorridorDialogProps) {
  const { role } = useBureau();
  const canEdit = canEditCorridors(role);
  const saved: CorridorDraft = {
    min: minorToInput(corridor.minSendMinor, corridor.sendCurrency),
    max: minorToInput(corridor.maxSendMinor, corridor.sendCurrency),
    ttl: String(corridor.quoteTtlSeconds),
    quotingEnabled: corridor.quotingEnabled,
  };
  const [draft, setDraft] = useState(saved);
  const origin = COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry;
  const destination = COUNTRY_NAME[corridor.destinationCountry] ?? corridor.destinationCountry;

  // The API refuses a zero minimum or a minimum above the maximum.
  const min = parseMinor(draft.min, corridor.sendCurrency);
  const max = parseMinor(draft.max, corridor.sendCurrency);
  let limitError: string | null = null;
  if (min === null || max === null) limitError = "Enter both limits as amounts, e.g. 2500 or 2500.50.";
  else if (min === BigInt(0)) limitError = "The smallest transfer must be more than zero.";
  else if (min > max) limitError = "The smallest transfer can't be more than the largest.";
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const sampleOnly = () => toast("Sample data: nothing was sent");
  const footer = canEdit && isDirty ? (
    <>
      <Button variant="ghost" onClick={() => setDraft(saved)}>Discard</Button>
      <Button disabled={limitError !== null} onClick={sampleOnly}>Save changes</Button>
    </>
  ) : undefined;

  return (
    <RecordDialog title={`${origin} to ${destination}`} copy={{ label: "Corridor ID", value: corridor.id }} isOpen={isOpen} onOpenChange={onOpenChange} footer={footer}>
      <div className="flex flex-col gap-6 px-5 pt-3 pb-2">
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 px-4 py-3">
          <CountryFlag country={corridor.originCountry} className="size-8" />
          <span className="font-mono text-sm">{corridor.sendCurrency}</span>
          <span className="h-px flex-1 border-t border-dashed border-muted-foreground/40" />
          <ArrowRightIcon className="size-4 text-muted-foreground" />
          <span className="font-mono text-sm">{corridor.receiveCurrency}</span>
          <CountryFlag country={corridor.destinationCountry} className="size-8" />
        </div>
        <p className="-mt-3 text-xs text-muted-foreground">Countries and currencies are fixed once a corridor exists. To change them, add a new corridor.</p>
        <CorridorSettings
          draft={draft}
          currency={corridor.sendCurrency}
          canEdit={canEdit}
          limitError={limitError}
          hasRouteOn={routes.some((route) => route.enabled)}
          onChange={setDraft}
        />
        <RouteList routes={routes} canEdit={canEdit} onEnable={sampleOnly} onDisable={onDisableRoute} onAdd={sampleOnly} />
      </div>
    </RecordDialog>
  );
}

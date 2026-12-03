"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CorridorsIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { TURN_OFF_ROUTE } from "@/features/corridor/corridor.actions";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { canEditCorridors } from "@/features/corridor/corridor.rules";
import { SAMPLE_CORRIDORS, SAMPLE_ROUTES } from "@/features/corridor/corridor.sample";
import type { Corridor, CorridorRoute } from "@/features/corridor/corridor.types";
import { toast } from "@/lib/toast";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { CorridorDialog } from "./corridor-dialog";
import { CorridorMap } from "./corridor-map";
import { NewCorridorDialog } from "./new-corridor-dialog";

const routesOf = (corridorId: string) => SAMPLE_ROUTES[corridorId] ?? [];

export function CorridorsView() {
  const { role } = useBureau();
  const [opened, setOpened] = useState<Corridor | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [routeToDisable, setRouteToDisable] = useState<CorridorRoute | null>(null);
  const [isCreating, setCreating] = useState(false);

  const open = (corridor: Corridor) => {
    setOpened(corridor);
    setDialogOpen(true);
  };

  // The corridor dialog closes first, so the confirmation never sits on top of it.
  const askToDisable = (route: CorridorRoute) => {
    setDialogOpen(false);
    setRouteToDisable(route);
  };

  const finish = () => {
    toast("Sample data: nothing was sent");
    setRouteToDisable(null);
    setCreating(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Corridors" description="The countries you take money from, their limits, and the routes that carry each transfer." />
        {canEditCorridors(role) && <Button onClick={() => setCreating(true)}><PlusIcon />New corridor</Button>}
      </div>
      <CorridorMap corridors={SAMPLE_CORRIDORS} routesOf={routesOf} onOpen={open} />
      {opened && (
        <CorridorDialog
          key={opened.id}
          corridor={opened}
          routes={routesOf(opened.id)}
          isOpen={isDialogOpen}
          onOpenChange={setDialogOpen}
          onDisableRoute={askToDisable}
        />
      )}
      {routeToDisable && (
        <ConfirmDialog
          {...TURN_OFF_ROUTE}
          icon={CorridorsIcon}
          summary={<>{FUNDING_METHOD[routeToDisable.fundingMethod]} to {PAYOUT_METHOD[routeToDisable.payoutMethod].toLowerCase()}</>}
          onConfirm={finish}
          onClose={() => setRouteToDisable(null)}
        />
      )}
      {isCreating && <NewCorridorDialog corridors={SAMPLE_CORRIDORS} onSave={finish} onClose={() => setCreating(false)} />}
    </div>
  );
}

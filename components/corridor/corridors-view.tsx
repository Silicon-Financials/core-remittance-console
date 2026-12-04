"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CorridorsIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TURN_OFF_ROUTE } from "@/features/corridor/corridor.actions";
import { useCorridors, useCreateCorridor, useSetRouteEnabled } from "@/features/corridor/corridor.hooks";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { canEditCorridors } from "@/features/corridor/corridor.rules";
import type { CorridorRoute, NewCorridorInput } from "@/features/corridor/corridor.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { CorridorDialog } from "./corridor-dialog";
import { CorridorMap } from "./corridor-map";
import { NewCorridorDialog } from "./new-corridor-dialog";

export function CorridorsView() {
  const { role } = useBureau();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [routeToDisable, setRouteToDisable] = useState<{ corridorId: string; route: CorridorRoute } | null>(null);
  const [isCreating, setCreating] = useState(false);
  const corridors = useCorridors({ page, limit });
  const createCorridor = useCreateCorridor();
  const setRouteEnabled = useSetRouteEnabled();

  // Read from the list, so the open dialog shows the corridor as last saved.
  const opened = corridors.data?.data.find((corridor) => corridor.id === openedId);

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const open = (corridorId: string) => {
    setOpenedId(corridorId);
    setDialogOpen(true);
  };

  // The corridor dialog closes first, so the confirmation never sits on top of it.
  const askToDisable = (corridorId: string, route: CorridorRoute) => {
    setDialogOpen(false);
    setRouteToDisable({ corridorId, route });
  };

  const disableRoute = () => {
    if (routeToDisable) setRouteEnabled.mutate({ corridorId: routeToDisable.corridorId, routeId: routeToDisable.route.id, enabled: false });
    setRouteToDisable(null);
  };

  // The dialog stays open on a failure, such as a corridor that already exists.
  const create = (input: NewCorridorInput) => createCorridor.mutate(input, { onSuccess: () => setCreating(false) });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Corridors" description="The countries you take money from, their limits, and the routes that carry each transfer." />
        {canEditCorridors(role) && <Button onClick={() => setCreating(true)}><PlusIcon />New corridor</Button>}
      </div>
      {!corridors.data && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={corridors.isPending} isError={corridors.isError} what="your corridors" onRetry={() => corridors.refetch()} />
        </Card>
      )}
      {corridors.data && (
        // Dimmed while the next page replaces the one still showing.
        <div className={corridors.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <CorridorMap
            corridors={corridors.data.data}
            total={corridors.data.pagination.total}
            onOpen={(corridor) => open(corridor.id)}
            footer={<Pager page={page} limit={limit} total={corridors.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />}
          />
        </div>
      )}
      {opened && (
        <CorridorDialog
          key={opened.id}
          corridor={opened}
          isOpen={isDialogOpen}
          onOpenChange={setDialogOpen}
          onDisableRoute={(route) => askToDisable(opened.id, route)}
        />
      )}
      {routeToDisable && (
        <ConfirmDialog
          {...TURN_OFF_ROUTE}
          icon={CorridorsIcon}
          summary={<>{FUNDING_METHOD[routeToDisable.route.fundingMethod]} to {PAYOUT_METHOD[routeToDisable.route.payoutMethod].toLowerCase()}</>}
          onConfirm={disableRoute}
          onClose={() => setRouteToDisable(null)}
        />
      )}
      {isCreating && <NewCorridorDialog isSaving={createCorridor.isPending} onSave={create} onClose={() => setCreating(false)} />}
    </div>
  );
}

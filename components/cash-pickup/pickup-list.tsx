"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { CashPickupIcon } from "@/components/icons/operations-icons";
import { BranchesIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useBranchOptions } from "@/features/branch/branch.hooks";
import { PICKUP_ACTIONS, type PickupAction } from "@/features/cash-pickup/cash-pickup.actions";
import { usePickups, useResolvePickup } from "@/features/cash-pickup/cash-pickup.hooks";
import { PICKUP_STATUS } from "@/features/cash-pickup/cash-pickup.labels";
import type { PickupRow, PickupStatus } from "@/features/cash-pickup/cash-pickup.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { PickupDialog } from "./pickup-dialog";
import { PickupSummary } from "./pickup-summary";
import { PickupTable } from "./pickup-table";

const ANY_BRANCH = "any";

export function PickupList() {
  const { role, branch } = useBureau();
  // The API holds a teller to their current branch; only admin and finance pick one.
  const isTeller = role === "OPERATIONS";
  const [status, setStatus] = useState<PickupStatus | null>(null);
  const [branchId, setBranchId] = useState(ANY_BRANCH);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PickupAction | null>(null);
  const pickups = usePickups({ status, branchId: branchId === ANY_BRANCH ? null : branchId });
  const branchOptions = useBranchOptions();
  const resolve = useResolvePickup();

  const rows = pickups.data?.pages.flatMap((page) => page.data) ?? [];
  const opened = rows.find((row) => row.id === openedId);
  const branchItems = [{ value: ANY_BRANCH, label: "All branches" }];
  for (const option of branchOptions.data?.pages.flatMap((page) => page.data) ?? []) branchItems.push({ value: option.id, label: option.name });

  const openPickup = (row: PickupRow) => {
    setOpenedId(row.id);
    setOpen(true);
  };

  // The record closes first, so the confirmation never stacks on it.
  const startAction = (action: PickupAction) => {
    setOpen(false);
    setPendingAction(action);
  };

  const finishAction = (reason: string | null) => {
    if (opened && pendingAction) resolve.mutate({ pickupId: opened.id, outcome: PICKUP_ACTIONS[pendingAction].outcome, reason });
    setPendingAction(null);
  };

  if (isTeller && branch === null) {
    return <Card className="py-0"><PanelEmpty title="No pickup history" detail="Pickups are listed by branch, and you are not assigned to one." /></Card>;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
        {!isTeller && (
          <>
            <Select value={branchId} items={branchItems} onValueChange={(next) => setBranchId(next ?? ANY_BRANCH)}>
              <SelectTrigger size="sm" aria-label="Branch" className="shrink-0 text-[13px]">
                <BranchesIcon className="size-4 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {branchItems.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Separator orientation="vertical" className="h-5 self-center!" />
          </>
        )}
        <FilterChips label="Filter by status" value={status} options={PICKUP_STATUS} onChange={setStatus} />
      </div>
      <Card className="gap-0 py-0">
        <ListStatus isPending={pickups.isPending} isError={pickups.isError} what="cash pickups" onRetry={() => pickups.refetch()} />
        {pickups.data && (
          <div className={pickups.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <PickupTable rows={rows} onOpen={openPickup} />
            {pickups.hasNextPage && (
              <div className="flex justify-center border-t py-2">
                <Button variant="ghost" size="sm" disabled={pickups.isFetchingNextPage} onClick={() => pickups.fetchNextPage()}>
                  {pickups.isFetchingNextPage ? "Loading…" : "Load more"}
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>
      {opened && <PickupDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} onAction={startAction} />}
      {opened && pendingAction && (
        <ConfirmDialog
          {...PICKUP_ACTIONS[pendingAction]}
          icon={CashPickupIcon}
          summary={<PickupSummary amountMinor={opened.amountMinor} currency={opened.currency} beneficiaryName={opened.beneficiaryName} />}
          onConfirm={finishAction}
          onClose={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}

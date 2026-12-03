"use client";

import { useState } from "react";

import { FilterChips } from "@/components/filter-chips";
import { BranchesIcon } from "@/components/icons/settings-icons";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { CashPickupIcon } from "@/components/icons/operations-icons";
import { Pager } from "@/components/pager";
import { SearchInput } from "@/components/search-input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { PICKUP_ACTIONS, type PickupAction } from "@/features/cash-pickup/cash-pickup.actions";
import { PICKUP_STATUS } from "@/features/cash-pickup/cash-pickup.labels";
import { SAMPLE_BRANCHES } from "@/features/cash-pickup/cash-pickup.sample";
import type { PickupOutcome, PickupRow, PickupStatus } from "@/features/cash-pickup/cash-pickup.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { matchesSearch } from "@/lib/search";
import { PickupDialog } from "./pickup-dialog";
import { PickupSummary } from "./pickup-summary";
import { PickupTable } from "./pickup-table";

const ANY_BRANCH = "any";
const NO_BRANCH = "none";
const BRANCH_ITEMS = [
  { value: ANY_BRANCH, label: "All branches" },
  ...SAMPLE_BRANCHES.map((branch) => ({ value: branch.id, label: branch.name })),
];

interface PickupListProps {
  rows: PickupRow[];
  onResolve: (pickupId: string, outcome: PickupOutcome, reason: string | null) => void;
}

export function PickupList({ rows, onResolve }: PickupListProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PickupStatus | null>(null);
  const { role, branch } = useBureau();
  const isTeller = role === "OPERATIONS";
  const [chosenBranchId, setBranchId] = useState(ANY_BRANCH);
  // Tellers are held to their own branch, and see nothing without one; admins and finance choose.
  let branchId = chosenBranchId;
  if (isTeller) branchId = branch?.id ?? NO_BRANCH;
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PickupAction | null>(null);

  const matches = rows.filter((row) => {
    if (status !== null && row.status !== status) return false;
    if (!matchesSearch(search, [row.reference, row.beneficiaryName, row.claimedBy.name])) return false;
    return branchId === ANY_BRANCH || row.branch.id === branchId;
  });
  const pageRows = matches.slice((page - 1) * limit, page * limit);
  const opened = rows.find((row) => row.id === openedId);

  const changeSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };

  const changeStatus = (next: PickupStatus | null) => {
    setStatus(next);
    setPage(1);
  };

  const changeBranch = (next: string | null) => {
    setBranchId(next ?? ANY_BRANCH);
    setPage(1);
  };

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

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
    if (opened && pendingAction) onResolve(opened.id, PICKUP_ACTIONS[pendingAction].outcome, reason);
    setPendingAction(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
        <SearchInput label="Reference or name" value={search} onChange={changeSearch} />
        {!isTeller && (
          <>
            <Select value={branchId} items={BRANCH_ITEMS} onValueChange={changeBranch}>
              <SelectTrigger size="sm" aria-label="Branch" className="shrink-0 text-[13px]">
                <BranchesIcon className="size-4 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BRANCH_ITEMS.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Separator orientation="vertical" className="h-5 self-center!" />
          </>
        )}
        <FilterChips label="Filter by status" value={status} options={PICKUP_STATUS} onChange={changeStatus} />
      </div>
      <Card className="gap-0 py-0">
        <PickupTable rows={pageRows} onOpen={openPickup} />
        <Pager page={page} limit={limit} total={matches.length} onPageChange={setPage} onLimitChange={changeLimit} />
      </Card>
      {opened && (
        <PickupDialog
          key={opened.id}
          row={opened}
          isOpen={isOpen}
          onOpenChange={setOpen}
          onAction={startAction}
        />
      )}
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

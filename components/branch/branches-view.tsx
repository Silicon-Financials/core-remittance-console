"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { BranchesIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PAUSE_BRANCH } from "@/features/branch/branch.actions";
import { useBranches, useCreateBranch, useUpdateBranch } from "@/features/branch/branch.hooks";
import { BRANCH_COUNTRY, canEditBranches } from "@/features/branch/branch.rules";
import type { BranchRow } from "@/features/branch/branch.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { BranchDialog } from "./branch-dialog";
import { BranchTable } from "./branch-table";

type Editing = { branch: BranchRow | null } | null;

export function BranchesView() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [editing, setEditing] = useState<Editing>(null);
  const [toPause, setToPause] = useState<BranchRow | null>(null);
  const { role } = useBureau();
  const canEdit = canEditBranches(role);
  const branches = useBranches({ page, limit });
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  // The dialog stays open on a failure, such as a code another branch already uses.
  const save = ({ code, name }: { code: string; name: string }) => {
    const close = { onSuccess: () => setEditing(null) };
    if (editing?.branch) updateBranch.mutate({ branchId: editing.branch.id, input: { name } }, close);
    else createBranch.mutate({ code, name, country: BRANCH_COUNTRY }, close);
  };

  // Turning on is harmless; pausing stops pickups there, so it asks first.
  const toggle = (branch: BranchRow) => {
    if (branch.status === "DISABLED") updateBranch.mutate({ branchId: branch.id, input: { status: "ENABLED" } });
    if (branch.status === "ENABLED") setToPause(branch);
  };

  const pause = () => {
    if (toPause) updateBranch.mutate({ branchId: toPause.id, input: { status: "DISABLED" } });
    setToPause(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Branches" description="Where customers collect cash, and who is placed at each one." />
        {canEdit && <Button onClick={() => setEditing({ branch: null })}><PlusIcon />Add branch</Button>}
      </div>
      {branches.isPending && <Skeleton className="h-64 rounded-xl" />}
      {branches.isError && (
        <Card className="items-center gap-0 py-0 pb-6">
          <PanelEmpty title="We couldn’t load your branches" detail="Check your connection and try again." />
          <Button variant="outline" size="sm" onClick={() => branches.refetch()}>Try again</Button>
        </Card>
      )}
      {branches.data && (
        // Dimmed while the next page replaces the one still showing.
        <div className={branches.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <BranchTable
            branches={branches.data.data}
            canEdit={canEdit}
            onRename={(branch) => setEditing({ branch })}
            onToggle={toggle}
            footer={<Pager page={page} limit={limit} total={branches.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />}
          />
        </div>
      )}
      {editing && (
        <BranchDialog branch={editing.branch} isSaving={createBranch.isPending || updateBranch.isPending} onSave={save} onClose={() => setEditing(null)} />
      )}
      {toPause && (
        <ConfirmDialog {...PAUSE_BRANCH} icon={BranchesIcon} summary={<>{toPause.name} · {toPause.code}</>} onConfirm={pause} onClose={() => setToPause(null)} />
      )}
    </div>
  );
}

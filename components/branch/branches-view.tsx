"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { BranchesIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { PAUSE_BRANCH, PAUSE_LAST_BRANCH } from "@/features/branch/branch.actions";
import { canEditBranches } from "@/features/branch/branch.rules";
import { OPENING_HOURS, SAMPLE_BRANCHES, SAMPLE_PICKUP_HOURS } from "@/features/branch/branch.sample";
import type { Branch } from "@/features/branch/branch.types";
import { toast } from "@/lib/toast";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { BranchDialog } from "./branch-dialog";
import { BranchTable } from "./branch-table";
import { PickupHeatmap } from "./pickup-heatmap";
import { PickupWaffle } from "./pickup-waffle";

type Editing = { branch: Branch | null } | null;

export function BranchesView() {
  const [editing, setEditing] = useState<Editing>(null);
  const [toPause, setToPause] = useState<Branch | null>(null);
  const { role } = useBureau();
  const canEdit = canEditBranches(role);
  const activeCount = SAMPLE_BRANCHES.filter((branch) => branch.status === "ENABLED").length;

  const sampleOnly = () => {
    toast("Sample data: nothing was sent");
    setEditing(null);
    setToPause(null);
  };

  // Turning on is harmless; pausing stops pickups there, so it asks first.
  const toggle = (branch: Branch) => {
    if (branch.status === "DISABLED") sampleOnly();
    if (branch.status === "ENABLED") setToPause(branch);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Branches" description="Where customers collect cash, and how busy each one is." />
        {canEdit && <Button onClick={() => setEditing({ branch: null })}><PlusIcon />Add branch</Button>}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <PickupWaffle branches={SAMPLE_BRANCHES} />
        <PickupHeatmap cells={SAMPLE_PICKUP_HOURS} hours={OPENING_HOURS} />
      </div>
      <BranchTable branches={SAMPLE_BRANCHES} canEdit={canEdit} onRename={(branch) => setEditing({ branch })} onToggle={toggle} />
      {editing && <BranchDialog branch={editing.branch} branches={SAMPLE_BRANCHES} onSave={sampleOnly} onClose={() => setEditing(null)} />}
      {toPause && (
        <ConfirmDialog
          {...(activeCount === 1 ? PAUSE_LAST_BRANCH : PAUSE_BRANCH)}
          icon={BranchesIcon}
          summary={<>{toPause.name} · {toPause.code}</>}
          onConfirm={sampleOnly}
          onClose={() => setToPause(null)}
        />
      )}
    </div>
  );
}

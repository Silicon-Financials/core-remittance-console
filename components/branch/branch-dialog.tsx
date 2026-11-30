"use client";

import { useState } from "react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { branchProblem } from "@/features/branch/branch.rules";
import type { Branch } from "@/features/branch/branch.types";

interface BranchDialogProps {
  /** Null adds a new branch; a branch renames it. */
  branch: Branch | null;
  branches: Branch[];
  onSave: () => void;
  onClose: () => void;
}

export function BranchDialog({ branch, branches, onSave, onClose }: BranchDialogProps) {
  const [code, setCode] = useState(branch?.code ?? "");
  const [name, setName] = useState(branch?.name ?? "");
  const isNew = branch === null;

  const codeTaken = isNew && branches.some((other) => other.code === code.trim().toUpperCase());
  let problem = branchProblem(code, name);
  if (codeTaken) problem = "Another branch already uses this code.";
  const isChanged = isNew || name.trim() !== branch.name;
  const hasTyped = code !== "" || name !== "";

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-sm">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{isNew ? "Add a branch" : "Rename branch"}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            {isNew ? "A place where customers collect cash. It starts paused, so turn it on once staff are in place." : "Only the name changes. The code stays the same on every record."}
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="branch-name">Name</Label>
            <Input id="branch-name" autoFocus maxLength={80} placeholder="e.g. Serrekunda Market" value={name} className="h-9" onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="branch-code">Short code</Label>
            <Input id="branch-code" disabled={!isNew} maxLength={20} placeholder="e.g. SRK" value={code} className="h-9 font-mono uppercase" onChange={(event) => setCode(event.target.value)} />
            {isNew && <p className="text-xs text-muted-foreground">Printed on receipts and can’t be changed later.</p>}
          </div>
          <p className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-[13px]"><CountryFlag country="GM" className="size-4" />In The Gambia</p>
          {problem && hasTyped && <p className="text-xs text-destructive">{problem}</p>}
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null || !isChanged} onClick={onSave}>{isNew ? "Add branch" : "Save name"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { newBureauProblem, slugFrom } from "@/features/bureau/bureau.rules";
import type { Bureau } from "@/features/bureau/bureau.types";

interface NewBureauDialogProps {
  bureaus: Bureau[];
  onSave: () => void;
  onClose: () => void;
}

export function NewBureauDialog({ bureaus, onSave, onClose }: NewBureauDialogProps) {
  const [name, setName] = useState("");
  // Follows the name until someone edits it, then stays as typed.
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const slug = typedSlug ?? slugFrom(name);
  const problem = newBureauProblem({ name, slug, adminEmail }, bureaus);
  const hasTyped = name !== "" || adminEmail !== "";

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Add a bureau</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            It starts with live transfers off and verification not started. Its first admin gets an email invitation to set it up.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <FieldRow label="Bureau name" htmlFor="bureau-name">
            <Input id="bureau-name" autoFocus maxLength={120} placeholder="e.g. Kairaba Express" value={name} className="h-9" onChange={(event) => setName(event.target.value)} />
          </FieldRow>
          <FieldRow label="Short name" htmlFor="bureau-slug" hint="Used in links and app setup. It can’t be changed later.">
            <Input id="bureau-slug" maxLength={50} value={slug} className="h-9 font-mono" onChange={(event) => setTypedSlug(event.target.value.toLowerCase())} />
          </FieldRow>
          <FieldRow label="First admin’s email" htmlFor="bureau-admin">
            <Input id="bureau-admin" type="email" placeholder="owner@bureau.gm" value={adminEmail} className="h-9" onChange={(event) => setAdminEmail(event.target.value)} />
          </FieldRow>
          {problem && hasTyped && <p className="text-xs text-destructive">{problem}</p>}
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null} onClick={onSave}>Add bureau and invite admin</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

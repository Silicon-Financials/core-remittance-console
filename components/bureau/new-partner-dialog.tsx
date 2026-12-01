"use client";

import { useState } from "react";

import { FieldRow } from "@/components/field-row";
import { Segmented } from "@/components/overview/segmented";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SAMPLE_PROVIDERS } from "@/features/partner/partner.sample";

type Environment = "LIVE" | "SANDBOX";

const ENVIRONMENTS: { value: Environment; label: string }[] = [
  { value: "LIVE", label: "Live" },
  { value: "SANDBOX", label: "Test" },
];

const PROVIDER_ITEMS = Object.fromEntries(SAMPLE_PROVIDERS.map((provider) => [provider.key, provider.name]));

export interface NewPartnerDraft {
  providerKey: string;
  environment: Environment;
  label: string;
  accountRef: string;
}

interface NewPartnerDialogProps {
  bureauName: string;
  /** Saving moves straight on to the keys, since the account can't be switched on without them. */
  onSave: (draft: NewPartnerDraft) => void;
  onClose: () => void;
}

export function NewPartnerDialog({ bureauName, onSave, onClose }: NewPartnerDialogProps) {
  const [providerKey, setProviderKey] = useState("");
  const [environment, setEnvironment] = useState<Environment>("LIVE");
  // Follows the provider's name until someone edits it.
  const [typedLabel, setTypedLabel] = useState<string | null>(null);
  const [accountRef, setAccountRef] = useState("");
  const provider = SAMPLE_PROVIDERS.find((candidate) => candidate.key === providerKey);
  const label = typedLabel ?? provider?.name ?? "";

  // Same bounds as createConnectionSchema.
  let problem: string | null = null;
  if (!provider) problem = "Choose the provider.";
  else if (label.trim().length < 1 || label.trim().length > 80) problem = "Name: 1 to 80 characters.";
  else if (accountRef.trim().length > 120) problem = "Account reference: up to 120 characters.";

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Add a partner account</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            An account Gomindz runs for {bureauName}. It starts switched off; add its keys next, then turn it on.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <FieldRow label="Provider" hint={provider?.does}>
            <Select value={providerKey} items={PROVIDER_ITEMS} onValueChange={(next) => next && setProviderKey(next)}>
              <SelectTrigger aria-label="Provider" className="w-full"><SelectValue placeholder="Choose a provider" /></SelectTrigger>
              <SelectContent>
                {SAMPLE_PROVIDERS.map((candidate) => <SelectItem key={candidate.key} value={candidate.key}>{candidate.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label="Account type" hint={environment === "LIVE" ? "Moves real money once switched on." : "The provider’s test account. No real money moves."}>
            <Segmented label="Account type" value={environment} options={ENVIRONMENTS} onChange={setEnvironment} />
          </FieldRow>
          <FieldRow label="Name the bureau sees" htmlFor="partner-label">
            <Input id="partner-label" maxLength={80} value={label} className="h-9" onChange={(event) => setTypedLabel(event.target.value)} />
          </FieldRow>
          <FieldRow label="Account reference" htmlFor="partner-account" hint="The account or merchant ID at the provider. Optional.">
            <Input id="partner-account" maxLength={120} placeholder="e.g. NB-118204" value={accountRef} className="h-9 font-mono" onChange={(event) => setAccountRef(event.target.value)} />
          </FieldRow>
          {problem && providerKey !== "" && <p className="text-xs text-destructive">{problem}</p>}
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null} onClick={() => onSave({ providerKey, environment, label: label.trim(), accountRef: accountRef.trim() })}>
            Add and continue to keys
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

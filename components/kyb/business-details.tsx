"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { detailProblem } from "@/features/kyb/kyb.rules";
import type { KybDetailChanges, KybDetails } from "@/features/kyb/kyb.types";

type Field = keyof KybDetails;

// maxLength matches the API's updateKybSchema.
const FIELDS: { field: Field; id: string; label: string; hint: string; placeholder: string; maxLength: number }[] = [
  { field: "legalName", id: "kyb-legal-name", label: "Legal business name", hint: "Exactly as it appears on your registration certificate.", placeholder: "e.g. Sample Bureau Ltd", maxLength: 200 },
  { field: "registrationNumber", id: "kyb-registration", label: "Registration number", hint: "From your business registration certificate.", placeholder: "e.g. C-2019-04411", maxLength: 50 },
  { field: "licenceNumber", id: "kyb-licence", label: "Operating licence number", hint: "From the licence that lets you send or exchange money.", placeholder: "e.g. CBG/BDC/0192", maxLength: 50 },
  { field: "tinNumber", id: "kyb-tin", label: "Tax ID (TIN)", hint: "Digits only. You can upload the certificate below instead.", placeholder: "e.g. 100234567", maxLength: 15 },
  { field: "registeredAddress", id: "kyb-address", label: "Registered address", hint: "Where the business is officially registered.", placeholder: "Street, town", maxLength: 300 },
];

const toDraft = (details: KybDetails): Record<Field, string> => ({
  legalName: details.legalName ?? "",
  registrationNumber: details.registrationNumber ?? "",
  tinNumber: details.tinNumber ?? "",
  licenceNumber: details.licenceNumber ?? "",
  registeredAddress: details.registeredAddress ?? "",
});

interface BusinessDetailsProps {
  details: KybDetails;
  isEditable: boolean;
  isSaving: boolean;
  onSave: (changes: KybDetailChanges) => void;
}

export function BusinessDetails({ details, isEditable, isSaving, onSave }: BusinessDetailsProps) {
  const saved = toDraft(details);
  const [draft, setDraft] = useState(saved);
  const hasProblem = FIELDS.some(({ field }) => detailProblem(field, draft[field], details[field]) !== null);

  // Only what differs from the saved file is sent.
  const changes: KybDetailChanges = {};
  for (const { field } of FIELDS) {
    const value = draft[field].trim();
    if (value !== saved[field]) changes[field] = value;
  }
  const isChanged = Object.keys(changes).length > 0;

  return (
    <Card className="gap-0 py-0">
      <div className="border-b px-5 py-3.5">
        <h2 className="text-base font-medium">Business details</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">Gomindz only sees them once you send them for review.</p>
      </div>
      <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
        {FIELDS.map(({ field, id, label, hint, placeholder, maxLength }) => {
          const problem = detailProblem(field, draft[field], details[field]);
          const isWide = field === "legalName" || field === "registeredAddress";
          const change = (value: string) => setDraft({ ...draft, [field]: value });
          return (
            <div key={field} id={id} className={`flex scroll-mt-20 flex-col gap-2 ${isWide ? "sm:col-span-2" : ""}`}>
              <Label htmlFor={`${id}-input`}>{label}</Label>
              {field === "registeredAddress" && (
                <Textarea id={`${id}-input`} rows={2} maxLength={maxLength} disabled={!isEditable} placeholder={placeholder} value={draft[field]} onChange={(event) => change(event.target.value)} />
              )}
              {field !== "registeredAddress" && (
                <Input id={`${id}-input`} maxLength={maxLength} disabled={!isEditable} placeholder={placeholder} value={draft[field]} className="h-9" onChange={(event) => change(event.target.value)} />
              )}
              {problem && <p className="text-xs text-destructive">{problem}</p>}
              {!problem && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
          );
        })}
      </div>
      {isEditable && isChanged && (
        <div className="flex justify-end gap-2 border-t px-5 py-3">
          <Button variant="ghost" disabled={isSaving} onClick={() => setDraft(saved)}>Discard</Button>
          <Button disabled={hasProblem || isSaving} onClick={() => onSave(changes)}>{isSaving ? "Saving…" : "Save details"}</Button>
        </div>
      )}
    </Card>
  );
}

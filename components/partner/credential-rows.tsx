"use client";

import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CredentialField } from "@/features/partner/partner.secrets";

interface CredentialRowsProps {
  fields: CredentialField[];
  isShown: boolean;
  onChange: (fields: CredentialField[]) => void;
}

/** Name and value pairs; names are whatever the provider's docs call them. */
export function CredentialRows({ fields, isShown, onChange }: CredentialRowsProps) {
  const update = (index: number, next: CredentialField) => onChange(fields.map((field, position) => (position === index ? next : field)));
  const remove = (index: number) => onChange(fields.filter((_, position) => position !== index));

  return (
    <div className="flex flex-col gap-2">
      {fields.map((field, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto] gap-2">
          <Input
            aria-label={`Credential ${index + 1} name`}
            placeholder="apiKey"
            autoComplete="off"
            value={field.name}
            className="h-8 font-mono text-xs"
            onChange={(event) => update(index, { ...field, name: event.target.value })}
          />
          <Input
            aria-label={`Credential ${index + 1} value`}
            type={isShown ? "text" : "password"}
            placeholder="Paste the value"
            autoComplete="off"
            value={field.value}
            className="h-8 font-mono text-xs"
            onChange={(event) => update(index, { ...field, value: event.target.value })}
          />
          <Button variant="ghost" size="icon-sm" aria-label={`Remove credential ${index + 1}`} disabled={fields.length === 1} onClick={() => remove(index)}>
            <XIcon />
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" className="self-start text-muted-foreground" onClick={() => onChange([...fields, { name: "", value: "" }])}>
        <PlusIcon />Add another credential
      </Button>
    </div>
  );
}

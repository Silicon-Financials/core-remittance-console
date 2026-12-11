"use client";

import { useState } from "react";
import { BadgeCheckIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nameProblem } from "@/features/account/account.rules";
import { initialsOf } from "@/lib/initials";
import { FieldRow } from "@/components/field-row";
import { SettingsSection } from "@/components/settings-section";

interface ProfileSectionProps {
  name: string;
  email: string;
  isEmailVerified: boolean;
  role: string;
  isSaving: boolean;
  onSave: (name: string) => void;
}

export function ProfileSection({ name, email, isEmailVerified, role, isSaving, onSave }: ProfileSectionProps) {
  const [draft, setDraft] = useState(name);
  const problem = nameProblem(draft);
  const isChanged = draft.trim() !== name;

  const footer = (
    <>
      {isChanged && <Button variant="ghost" size="sm" onClick={() => setDraft(name)}>Discard</Button>}
      <Button size="sm" disabled={!isChanged || problem !== null || isSaving} onClick={() => onSave(draft.trim())}>Save changes</Button>
    </>
  );

  return (
    <SettingsSection title="Profile" description="Your name shows on the audit log and on anything you approve or record. The email is your login." footer={footer}>
      <div className="flex items-center gap-3">
        <Avatar className="size-11">
          <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">{initialsOf(draft.trim() || name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium">{draft.trim() || name}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{email}</p>
        </div>
      </div>
      <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
        <FieldRow label="Full name" htmlFor="account-name" error={problem}>
          <Input id="account-name" maxLength={120} value={draft} className="h-8 text-xs" onChange={(event) => setDraft(event.target.value)} />
        </FieldRow>
        <FieldRow label="Email" hint="To change it, contact Gomindz.">
          <div className="flex h-8 items-center gap-2 rounded-lg border border-border/60 bg-muted/40 px-2.5">
            <span className="min-w-0 flex-1 truncate text-xs text-foreground/80">{email}</span>
            {isEmailVerified && (
              <span className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <BadgeCheckIcon className="size-3.5" />Verified
              </span>
            )}
          </div>
        </FieldRow>
        <FieldRow label="Role" hint="Set by your bureau’s admins.">
          <span className="flex h-8 items-center rounded-lg border border-border/60 bg-muted/40 px-2.5 text-xs text-foreground/80">{role}</span>
        </FieldRow>
      </div>
    </SettingsSection>
  );
}

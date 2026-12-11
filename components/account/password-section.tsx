"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { MIN_PASSWORD, passwordProblem } from "@/features/account/account.rules";
import { FieldRow } from "@/components/field-row";
import { SettingsSection } from "@/components/settings-section";

const EMPTY = { current: "", next: "", confirm: "" };

// Three to a row once there is room, so no field stretches across the whole column.
const FIELDS = [
  { key: "current", label: "Current password", autoComplete: "current-password" },
  { key: "next", label: "New password", autoComplete: "new-password" },
  { key: "confirm", label: "Type the new password again", autoComplete: "new-password" },
] as const;

interface PasswordSectionProps {
  isSaving: boolean;
  isSendingReset: boolean;
  /** Calls onSaved only on success, so a wrong current password can be fixed in place. */
  onChange: (change: { currentPassword: string; newPassword: string; revokeOtherSessions: boolean }, onSaved: () => void) => void;
  onForgot: () => void;
}

export function PasswordSection({ isSaving, isSendingReset, onChange, onForgot }: PasswordSectionProps) {
  const [draft, setDraft] = useState(EMPTY);
  const [isShown, setShown] = useState(false);
  const [signOutOthers, setSignOutOthers] = useState(true);
  const problem = passwordProblem(draft);
  const hasTyped = draft.current !== "" || draft.next !== "" || draft.confirm !== "";

  const change = () => {
    onChange({ currentPassword: draft.current, newPassword: draft.next, revokeOtherSessions: signOutOthers }, () => setDraft(EMPTY));
  };

  const footer = (
    <>
      <Button variant="link" size="sm" className="me-auto h-auto px-0 text-xs text-muted-foreground" disabled={isSendingReset} onClick={onForgot}>Forgot your current password?</Button>
      <Button size="sm" disabled={problem !== null || isSaving} onClick={change}>Change password</Button>
    </>
  );

  return (
    <SettingsSection title="Password" description={`Use at least ${MIN_PASSWORD} characters. A short sentence is easier to remember than random letters.`} footer={footer}>
      <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
        {FIELDS.map(({ key, label, autoComplete }) => (
          <FieldRow key={key} label={label} htmlFor={`password-${key}`}>
            <InputGroup className="h-8">
              <InputGroupInput
                id={`password-${key}`}
                type={isShown ? "text" : "password"}
                autoComplete={autoComplete}
                value={draft[key]}
                className="text-xs"
                onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
              />
              {key === "current" && (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="icon-xs" aria-label={isShown ? "Hide passwords" : "Show passwords"} onClick={() => setShown(!isShown)}>
                    {isShown ? <EyeOffIcon /> : <EyeIcon />}
                  </InputGroupButton>
                </InputGroupAddon>
              )}
            </InputGroup>
          </FieldRow>
        ))}
      </div>
      <label className="flex items-start gap-2.5 text-xs">
        <Checkbox checked={signOutOthers} onCheckedChange={(checked) => setSignOutOthers(checked === true)} className="mt-0.5" />
        <span>
          <span className="font-medium text-foreground/80">Sign out of my other devices</span>
          <span className="block text-muted-foreground">Recommended if you think someone else knows your password.</span>
        </span>
      </label>
      {problem && hasTyped && <p className="text-xs text-destructive">{problem}</p>}
    </SettingsSection>
  );
}

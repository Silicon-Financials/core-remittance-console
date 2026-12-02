"use client";

import { useState, type ReactNode, type SubmitEvent } from "react";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRegisterFromInvitation, useSendVerificationEmail } from "@/features/auth/auth.hooks";
import { newPasswordProblem } from "@/features/auth/auth.rules";
import type { InvitationPreview } from "@/features/auth/auth.types";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

interface InviteRegisterFormProps {
  token: string;
  preview: InvitationPreview;
  meta: string;
  /** The "who is invited where" summary, drawn by the parent. */
  summary: ReactNode;
  backToSignIn: ReactNode;
}

export function InviteRegisterForm({ token, preview, meta, summary, backToSignIn }: InviteRegisterFormProps) {
  const register = useRegisterFromInvitation();
  const resend = useSendVerificationEmail();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const passwordIssue = newPasswordProblem(password, confirm);
  const isReady = name.trim().length >= 2 && passwordIssue === null && !register.isPending;

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (isReady) register.mutate({ token, name: name.trim(), password });
  };

  if (register.isSuccess) {
    return (
      <AuthTicket meta={meta} title="Confirm your email" description={<>We sent a link to <span className="font-medium text-foreground">{preview.email}</span>. Open it, then sign in to finish joining.</>} stub={backToSignIn}>
        <Button variant="outline" className="h-10 w-full" disabled={resend.isPending} onClick={() => resend.mutate({ email: preview.email, returnPath: "/invite/" + token })}>Resend the email</Button>
      </AuthTicket>
    );
  }

  return (
    <AuthTicket meta={meta} title="You’re invited" description="Create your account to join." stub={<span>Already have an account? {backToSignIn}</span>}>
      {summary}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FieldRow label="Your full name" htmlFor="invite-name">
          <Input id="invite-name" autoComplete="name" autoFocus maxLength={120} value={name} className="h-10" onChange={(event) => setName(event.target.value)} />
        </FieldRow>
        <FieldRow label="Choose a password" htmlFor="invite-password" hint="At least 8 characters.">
          <PasswordInput id="invite-password" autoComplete="new-password" value={password} onChange={setPassword} />
        </FieldRow>
        <FieldRow label="Type it again" htmlFor="invite-confirm" error={password !== "" && confirm !== "" ? passwordIssue : null}>
          <PasswordInput id="invite-confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} />
        </FieldRow>
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={!isReady}>{register.isPending ? "Creating account…" : "Create account"}</Button>
      </form>
    </AuthTicket>
  );
}

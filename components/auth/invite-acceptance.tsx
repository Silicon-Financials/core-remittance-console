"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { InvitationPreview } from "@/features/auth/auth.sample";
import { newPasswordProblem } from "@/features/auth/auth.rules";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import { formatDay } from "@/lib/date";
import { toast } from "@/lib/toast";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

const backToSignIn = <Link href="/sign-in" className="font-medium text-foreground underline-offset-4 hover:underline">Go to sign in</Link>;

/** Who is invited where, read straight off the preview, so the person knows what they're joining. */
function InvitationLine({ preview }: { preview: InvitationPreview }) {
  return (
    <dl className="mb-6 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-1.5 rounded-xl bg-muted/50 px-4 py-3 text-[13px]">
      <dt className="text-muted-foreground">Joining</dt>
      <dd className="font-medium">{preview.tenantName ?? "Gomindz platform"}</dd>
      <dt className="text-muted-foreground">As</dt>
      <dd>{preview.role ? ROLE_LABEL[preview.role] : "Platform admin"}</dd>
      <dt className="text-muted-foreground">Email</dt>
      <dd className="truncate">{preview.email}</dd>
    </dl>
  );
}

export function InviteAcceptance({ preview }: { preview: InvitationPreview | null }) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isRegistered, setRegistered] = useState(false);
  const passwordIssue = newPasswordProblem(password, confirm);
  const isReady = name.trim().length >= 2 && passwordIssue === null;

  if (!preview) {
    return (
      <AuthTicket meta="Invitation" title="This link no longer works" description="It may have expired, been used already, or been cancelled. Ask whoever invited you to send a new one." stub={backToSignIn}>
        <Button variant="outline" className="h-10 w-full" render={<Link href="/sign-in" />}>Sign in instead</Button>
      </AuthTicket>
    );
  }

  const meta = `Invitation · ${preview.role ? ROLE_LABEL[preview.role] : "Platform"} · Expires ${formatDay(preview.expiresAt)}`;

  // Accepting needs a verified, signed-in account: an existing one signs in and comes back here.
  if (preview.accountExists) {
    return (
      <AuthTicket meta={meta} title="You’re invited" description="You already have a Gomindz account. Sign in with it to accept." stub={<span>Not you? Ask for the invitation to go to your own email.</span>}>
        <InvitationLine preview={preview} />
        <Button className="h-10 w-full" onClick={() => toast("Sample: this would sign you in, then accept")}>Sign in to accept</Button>
      </AuthTicket>
    );
  }

  if (isRegistered) {
    return (
      <AuthTicket meta={meta} title="Confirm your email" description={<>We sent a link to <span className="font-medium text-foreground">{preview.email}</span>. Open it, then sign in to finish joining.</>} stub={backToSignIn}>
        <Button variant="outline" className="h-10 w-full" onClick={() => toast("Sample: this would resend the confirmation email")}>Resend the email</Button>
      </AuthTicket>
    );
  }

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (isReady) setRegistered(true);
  };

  return (
    <AuthTicket meta={meta} title="You’re invited" description="Create your account to join." stub={<span>Already have an account? {backToSignIn}</span>}>
      <InvitationLine preview={preview} />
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
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={!isReady}>Create account</Button>
      </form>
    </AuthTicket>
  );
}

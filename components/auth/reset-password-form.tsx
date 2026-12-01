"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { newPasswordProblem } from "@/features/auth/auth.rules";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isDone, setDone] = useState(false);
  const problem = newPasswordProblem(password, confirm);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (problem === null) setDone(true);
  };

  if (isDone) {
    return (
      <AuthTicket meta="Password reset · Done" title="Password changed" description="Sign in with your new password.">
        <Button className="h-10 w-full" render={<Link href="/sign-in" />}>Go to sign in</Button>
      </AuthTicket>
    );
  }

  return (
    <AuthTicket
      meta="Password reset"
      title="Choose a new password"
      description="A short sentence is easier to remember than random letters."
      stub={<Link href="/sign-in" className="font-medium text-foreground underline-offset-4 hover:underline">Back to sign in</Link>}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FieldRow label="New password" htmlFor="reset-password">
          <PasswordInput id="reset-password" autoComplete="new-password" value={password} onChange={setPassword} />
        </FieldRow>
        <FieldRow label="Type it again" htmlFor="reset-confirm" error={password !== "" && confirm !== "" ? problem : null}>
          <PasswordInput id="reset-confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} />
        </FieldRow>
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={problem !== null}>Save new password</Button>
      </form>
    </AuthTicket>
  );
}

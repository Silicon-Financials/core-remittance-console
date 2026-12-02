"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { useResetPassword } from "@/features/auth/auth.hooks";
import { newPasswordProblem } from "@/features/auth/auth.rules";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

const backToSignIn = <Link href="/sign-in" className="font-medium text-foreground underline-offset-4 hover:underline">Back to sign in</Link>;

/** `token` is null when the link was expired, used, or opened without one. */
export function ResetPasswordForm({ token }: { token: string | null }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const reset = useResetPassword();
  const problem = newPasswordProblem(password, confirm);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (problem === null && token && !reset.isPending) reset.mutate({ token, newPassword: password });
  };

  if (!token || reset.data === "invalid-token") {
    return (
      <AuthTicket meta="Password reset" title="This link no longer works" description="Reset links work once, for one hour. Ask for a new one." stub={backToSignIn}>
        <Button className="h-10 w-full" render={<Link href="/forgot-password" />}>Send a new link</Button>
      </AuthTicket>
    );
  }

  if (reset.data === "changed") {
    return (
      <AuthTicket meta="Password reset · Done" title="Password changed" description="Sign in with your new password.">
        <Button className="h-10 w-full" render={<Link href="/sign-in" />}>Go to sign in</Button>
      </AuthTicket>
    );
  }

  return (
    <AuthTicket meta="Password reset" title="Choose a new password" description="A short sentence is easier to remember than random letters." stub={backToSignIn}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FieldRow label="New password" htmlFor="reset-password">
          <PasswordInput id="reset-password" autoComplete="new-password" value={password} onChange={setPassword} />
        </FieldRow>
        <FieldRow label="Type it again" htmlFor="reset-confirm" error={password !== "" && confirm !== "" ? problem : null}>
          <PasswordInput id="reset-confirm" autoComplete="new-password" value={confirm} onChange={setConfirm} />
        </FieldRow>
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={problem !== null || reset.isPending}>{reset.isPending ? "Saving…" : "Save new password"}</Button>
      </form>
    </AuthTicket>
  );
}

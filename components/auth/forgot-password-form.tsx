"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRequestPasswordReset } from "@/features/auth/auth.hooks";
import { isEmail } from "@/features/auth/auth.rules";
import { AuthTicket } from "./auth-ticket";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const requestReset = useRequestPasswordReset();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const isReady = isEmail(email) && !requestReset.isPending;

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isReady) return;
    const trimmedEmail = email.trim();
    requestReset.mutate(trimmedEmail, { onSuccess: () => setSentTo(trimmedEmail) });
  };

  const stub = <Link href="/sign-in" className="font-medium text-foreground underline-offset-4 hover:underline">Back to sign in</Link>;

  // The same answer whether or not the address has an account, so this page can't be used to find out.
  if (sentTo) {
    return (
      <AuthTicket meta="Password reset · Sent" title="Check your inbox" description={<>If <span className="font-medium text-foreground">{sentTo}</span> has an account, a link to choose a new password is on its way. It works for one hour.</>} stub={stub}>
        <Button variant="outline" className="h-10 w-full" onClick={() => setSentTo(null)}>Use a different email</Button>
      </AuthTicket>
    );
  }

  return (
    <AuthTicket meta="Password reset" title="Forgot your password?" description="Enter your work email and we’ll send you a link to choose a new one." stub={stub}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FieldRow label="Email" htmlFor="forgot-email">
          <Input id="forgot-email" type="email" autoComplete="email" autoFocus value={email} className="h-10" onChange={(event) => setEmail(event.target.value)} />
        </FieldRow>
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={!isReady}>{requestReset.isPending ? "Sending…" : "Send reset link"}</Button>
      </form>
    </AuthTicket>
  );
}

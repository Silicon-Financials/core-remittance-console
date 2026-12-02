"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendVerificationEmail, useSignIn } from "@/features/auth/auth.hooks";
import { isEmail } from "@/features/auth/auth.rules";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

/** `next` is a same-origin path the page has already checked. */
export function SignInForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const signIn = useSignIn();
  const resend = useSendVerificationEmail();
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const isReady = isEmail(email) && password !== "" && !signIn.isPending;

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!isReady) return;
    const trimmedEmail = email.trim();
    signIn.mutate({ email: trimmedEmail, password }, {
      onSuccess: (outcome) => {
        if (outcome === "unverified") setUnverifiedEmail(trimmedEmail);
        else router.replace(next);
      },
    });
  };

  if (unverifiedEmail) {
    return (
      <AuthTicket
        meta="Staff sign in · Unconfirmed"
        title="Confirm your email first"
        description={<>Open the link we sent to <span className="font-medium text-foreground">{unverifiedEmail}</span>, then sign in again.</>}
        stub={<button type="button" className="font-medium text-foreground underline-offset-4 hover:underline" onClick={() => setUnverifiedEmail(null)}>Back to sign in</button>}
      >
        <Button variant="outline" className="h-10 w-full" disabled={resend.isPending} onClick={() => resend.mutate({ email: unverifiedEmail, returnPath: "/sign-in" })}>Resend the email</Button>
      </AuthTicket>
    );
  }

  const stub = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Link href="/forgot-password" className="font-medium text-foreground underline-offset-4 hover:underline">Forgot your password?</Link>
      <span>No account? Your admin invites you.</span>
    </div>
  );

  return (
    <AuthTicket meta="Staff sign in" title="Welcome back" description="Sign in to your bureau or the Gomindz platform." stub={stub}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <FieldRow label="Email" htmlFor="sign-in-email">
          <Input id="sign-in-email" type="email" autoComplete="email" autoFocus value={email} className="h-10" onChange={(event) => setEmail(event.target.value)} />
        </FieldRow>
        <FieldRow label="Password" htmlFor="sign-in-password">
          <PasswordInput id="sign-in-password" autoComplete="current-password" value={password} onChange={setPassword} />
        </FieldRow>
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={!isReady}>{signIn.isPending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </AuthTicket>
  );
}

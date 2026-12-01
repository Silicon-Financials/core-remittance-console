"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isEmail } from "@/features/auth/auth.rules";
import { toast } from "@/lib/toast";
import { AuthTicket } from "./auth-ticket";
import { PasswordInput } from "./password-input";

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const isReady = isEmail(email) && password !== "";

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (isReady) toast("Sample: this would sign you in");
  };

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
        <Button type="submit" size="lg" className="mt-2 h-10 w-full" disabled={!isReady}>Sign in</Button>
      </form>
    </AuthTicket>
  );
}

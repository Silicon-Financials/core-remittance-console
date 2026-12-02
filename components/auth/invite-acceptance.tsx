"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useAcceptInvitation, useInvitationPreview, useSession } from "@/features/auth/auth.hooks";
import type { InvitationPreview } from "@/features/auth/auth.types";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import { formatDay } from "@/lib/date";
import { AuthTicket } from "./auth-ticket";
import { InviteRegisterForm } from "./invite-register-form";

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

export function InviteAcceptance({ token }: { token: string }) {
  const router = useRouter();
  const invitation = useInvitationPreview(token);
  const session = useSession();
  const accept = useAcceptInvitation();

  if (invitation.isPending || session.isPending) return null;

  // 404 (used, revoked, unknown) and 400 (expired) read the same to the invitee.
  if (invitation.isError) {
    return (
      <AuthTicket meta="Invitation" title="This link no longer works" description="It may have expired, been used already, or been cancelled. Ask whoever invited you to send a new one." stub={backToSignIn}>
        <Button variant="outline" className="h-10 w-full" render={<Link href="/sign-in" />}>Sign in instead</Button>
      </AuthTicket>
    );
  }

  const preview = invitation.data;
  const meta = `Invitation · ${preview.role ? ROLE_LABEL[preview.role] : "Platform"} · Expires ${formatDay(preview.expiresAt)}`;

  if (!preview.accountExists) {
    return <InviteRegisterForm token={token} preview={preview} meta={meta} summary={<InvitationLine preview={preview} />} backToSignIn={backToSignIn} />;
  }

  // Accepting needs a verified, signed-in account: an existing one signs in and comes back here.
  const signedInEmail = session.data?.user.email;
  if (!signedInEmail) {
    const signInHref = `/sign-in?next=${encodeURIComponent("/invite/" + token)}`;
    return (
      <AuthTicket meta={meta} title="You’re invited" description="You already have a Gomindz account. Sign in with it to accept." stub={<span>Not you? Ask for the invitation to go to your own email.</span>}>
        <InvitationLine preview={preview} />
        <Button className="h-10 w-full" render={<Link href={signInHref} />}>Sign in to accept</Button>
      </AuthTicket>
    );
  }

  const acceptAndEnter = () => accept.mutate(token, { onSuccess: () => router.replace("/overview") });

  return (
    <AuthTicket meta={meta} title="You’re invited" description={<>Signed in as <span className="font-medium text-foreground">{signedInEmail}</span>.</>} stub={<span>Not you? Ask for the invitation to go to your own email.</span>}>
      <InvitationLine preview={preview} />
      <Button className="h-10 w-full" disabled={accept.isPending} onClick={acceptAndEnter}>{accept.isPending ? "Joining…" : "Accept invitation"}</Button>
    </AuthTicket>
  );
}

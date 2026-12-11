"use client";

import { PageHeader } from "@/components/page-header";
import { useState } from "react";

import { useAccountSessions, useChangePassword, useRevokeOtherSessions, useRevokeSession, useUpdateName } from "@/features/account/account.hooks";
import { useRequestPasswordReset, useSession } from "@/features/auth/auth.hooks";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import { useConsoleWorkspace } from "@/features/workspace/workspace.hooks";
import { FieldRow } from "@/components/field-row";
import { PasswordSection } from "./password-section";
import { ProfileSection } from "./profile-section";
import { SessionsSection } from "./sessions-section";
import { SettingsSection } from "@/components/settings-section";

// Read-only values look like disabled inputs, so they line up with the editable fields above.
const READ_ONLY = "flex h-8 items-center truncate rounded-lg border border-border/60 bg-muted/40 px-2.5 text-xs text-foreground/80";

export function AccountView() {
  // Null for a platform admin who belongs to no bureau.
  const { bureau } = useConsoleWorkspace();
  const { data: session } = useSession();
  const sessions = useAccountSessions();
  const updateName = useUpdateName();
  const changePassword = useChangePassword();
  const requestReset = useRequestPasswordReset();
  const revokeSession = useRevokeSession();
  const revokeOthers = useRevokeOtherSessions();
  // Read once so "active now" doesn't shift on every render.
  const [now] = useState(() => Date.now());

  let roleLabel = "Platform admin";
  if (bureau) roleLabel = ROLE_LABEL[bureau.role];
  let branchLabel = "None";
  if (bureau?.branch) branchLabel = `${bureau.branch.name} (${bureau.branch.code})`;

  // ProfileSection seeds its inputs from these once, so it waits for the real values.
  if (!session) return null;
  const { user } = session;

  return (
    <div className="@container/main flex flex-col gap-5">
      <PageHeader title="Account settings" description="Your own details and sign-in. Changes here affect only you." />
      <ProfileSection
        name={user.name}
        email={user.email}
        isEmailVerified={user.emailVerified}
        role={roleLabel}
        isSaving={updateName.isPending}
        onSave={(name) => updateName.mutate(name)}
      />
      <PasswordSection
        isSaving={changePassword.isPending}
        isSendingReset={requestReset.isPending}
        onChange={(change, onSaved) => changePassword.mutate(change, { onSuccess: onSaved })}
        onForgot={() => requestReset.mutate(user.email)}
      />
      <SessionsSection
        sessions={sessions.data === undefined ? [] : sessions.data}
        currentId={session.session.id}
        now={now}
        isBusy={revokeSession.isPending || revokeOthers.isPending}
        onSignOut={(device) => revokeSession.mutate(device.token)}
        onSignOutOthers={() => revokeOthers.mutate()}
      />
      {bureau && (
        <SettingsSection title="Your bureau" description="Set by your bureau’s admins. Ask one of them if something here is wrong.">
          <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
            <FieldRow label="Bureau"><span className={READ_ONLY}>{bureau.tenantName}</span></FieldRow>
            <FieldRow label="Branch" hint={bureau.role === "OPERATIONS" ? undefined : "Only Operations staff pay out cash."}>
              <span className={READ_ONLY}>{branchLabel}</span>
            </FieldRow>
          </div>
        </SettingsSection>
      )}
    </div>
  );
}

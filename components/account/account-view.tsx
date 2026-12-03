"use client";

import { PageHeader } from "@/components/page-header";
import { SAMPLE_ACCOUNT_NOW, SAMPLE_ACCOUNT_SESSIONS } from "@/features/account/account.sample";
import { useSession } from "@/features/auth/auth.hooks";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import { useConsoleWorkspace } from "@/features/workspace/workspace.hooks";
import { toast } from "@/lib/toast";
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
  const sampleOnly = () => toast("Sample data: nothing was sent");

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
      <ProfileSection name={user.name} email={user.email} role={roleLabel} onSave={sampleOnly} />
      <PasswordSection onChange={sampleOnly} onForgot={() => toast(`Sample data: a reset link would go to ${user.email}`)} />
      <SessionsSection sessions={SAMPLE_ACCOUNT_SESSIONS} now={SAMPLE_ACCOUNT_NOW} onSignOut={sampleOnly} onSignOutOthers={sampleOnly} />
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

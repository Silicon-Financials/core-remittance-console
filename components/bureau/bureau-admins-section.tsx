"use client";

import { useState } from "react";

import { FieldRow } from "@/components/field-row";
import { SettingsSection } from "@/components/settings-section";
import { InviteTable } from "@/components/staff/invite-table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { StaffInvitation } from "@/features/staff/staff.types";

interface BureauAdminsSectionProps {
  invitations: StaffInvitation[];
  now: number;
  onInvite: () => void;
  onResend: (invitation: StaffInvitation) => void;
  onCancel: (invitation: StaffInvitation) => void;
}

/** Gomindz invites a bureau's admins; after that, the bureau's own admins invite the rest of its staff. */
export function BureauAdminsSection({ invitations, now, onInvite, onResend, onCancel }: BureauAdminsSectionProps) {
  const [email, setEmail] = useState("");
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const invite = () => {
    onInvite();
    setEmail("");
  };

  return (
    <SettingsSection title="Admin invitations" description="Invite the bureau’s admins here. Once one has joined, they invite the rest of their staff themselves.">
      <div className="flex items-end gap-2">
        <FieldRow label="Admin’s email" htmlFor="platform-admin-email" className="flex-1">
          <Input id="platform-admin-email" type="email" placeholder="owner@bureau.gm" value={email} className="h-8 text-xs" onChange={(event) => setEmail(event.target.value)} />
        </FieldRow>
        <Button size="sm" disabled={!isValid} onClick={invite}>Send invitation</Button>
      </div>
      <Card className="gap-0 overflow-hidden py-0">
        <InviteTable rows={invitations} now={now} onResend={onResend} onCancel={onCancel} />
      </Card>
    </SettingsSection>
  );
}

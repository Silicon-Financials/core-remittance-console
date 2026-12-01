"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { ConfirmDialog, type ConfirmCopy } from "@/components/confirm-dialog";
import { BureausIcon } from "@/components/icons/settings-icons";
import { PanelEmpty } from "@/components/panel-empty";
import { CANCEL_INVITE } from "@/features/staff/staff.actions";
import { APP_TURN_OFF, APP_TURN_ON, BUREAU_ACTION, BUREAU_STANDING } from "@/features/bureau/bureau.labels";
import { bureauStanding } from "@/features/bureau/bureau.rules";
import { SAMPLE_BUREAUS, SAMPLE_BUREAU_APPS, SAMPLE_BUREAU_INVITATIONS, SAMPLE_PLATFORM_NOW } from "@/features/bureau/bureau.sample";
import { PartnerKeysDialog } from "@/components/partner/partner-keys-dialog";
import { SAMPLE_PARTNERS, SAMPLE_PROVIDERS } from "@/features/partner/partner.sample";
import type { PartnerConnection } from "@/features/partner/partner.types";
import { formatDay } from "@/lib/date";
import { toast } from "@/lib/toast";
import { BureauAdminsSection } from "./bureau-admins-section";
import { BureauAppsSection } from "./bureau-apps-section";
import { BureauPartnersSection } from "./bureau-partners-section";
import { BureauStandingSection } from "./bureau-standing-section";
import { type NewPartnerDraft, NewPartnerDialog } from "./new-partner-dialog";

const sampleOnly = () => toast("Sample data: nothing was sent");

export function BureauDetailView({ bureauId }: { bureauId: string }) {
  const bureau = SAMPLE_BUREAUS.find((candidate) => candidate.id === bureauId);
  // One confirmation at a time: the copy and the line naming what it acts on.
  const [pending, setPending] = useState<{ copy: ConfirmCopy; summary: string } | null>(null);
  const [keysFor, setKeysFor] = useState<PartnerConnection | null>(null);
  const [isAddingPartner, setAddingPartner] = useState(false);

  if (!bureau) {
    return <PanelEmpty title="Bureau not found" detail="It may have been removed, or the link is wrong." />;
  }

  const standing = BUREAU_STANDING[bureauStanding(bureau)];
  // Gomindz-managed accounts only; the bureau's own accounts are its business.
  const partners = SAMPLE_PARTNERS.filter((partner) => partner.managedBy === "PLATFORM");

  const finish = () => {
    sampleOnly();
    setPending(null);
  };

  // Sample-only stand-in for what the create call returns; the keys dialog opens on it straight away.
  const addPartner = (draft: NewPartnerDraft) => {
    const provider = SAMPLE_PROVIDERS.find((candidate) => candidate.key === draft.providerKey);
    const now = new Date(SAMPLE_PLATFORM_NOW).toISOString();
    setAddingPartner(false);
    setKeysFor({
      id: `conn-new-${draft.providerKey}`,
      providerKey: draft.providerKey,
      managedBy: "PLATFORM",
      label: draft.label,
      accountRef: draft.accountRef || null,
      status: "DISABLED",
      payoutPrefunded: false,
      settlementCycleDays: null,
      hasCredentials: false,
      hasWebhookSecret: false,
      createdAt: now,
      updatedAt: now,
      roles: [provider?.role ?? "COLLECTS"],
      needsCredentials: true,
      needsWebhookSecret: provider?.needsWebhookSecret ?? true,
      webhookUrl: `https://api.gomindz.com/webhooks/${draft.providerKey}/conn-new-${draft.providerKey}`,
      lastIssue: null,
    });
  };

  return (
    <div className="@container/main flex flex-col gap-5">
      <div>
        <Link href="/platform/bureaus" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-3.5" />All bureaus
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[26px] leading-tight font-semibold tracking-tight">{bureau.name}</h1>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${standing.tone}`}>{standing.label}</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          <span className="font-mono">{bureau.slug}</span> · joined {formatDay(bureau.createdAt)}
        </p>
      </div>

      <BureauStandingSection bureau={bureau} onAction={(action) => setPending({ copy: BUREAU_ACTION[action], summary: bureau.name })} />
      <BureauAppsSection
        apps={SAMPLE_BUREAU_APPS}
        onAdd={sampleOnly}
        onToggle={(app) => setPending({ copy: app.status === "ENABLED" ? APP_TURN_OFF : APP_TURN_ON, summary: `${app.name} · ${app.appKey}` })}
      />
      <BureauAdminsSection
        invitations={SAMPLE_BUREAU_INVITATIONS}
        now={SAMPLE_PLATFORM_NOW}
        onInvite={sampleOnly}
        onResend={sampleOnly}
        onCancel={(invitation) => setPending({ copy: CANCEL_INVITE, summary: invitation.email })}
      />
      <BureauPartnersSection partners={partners} onAdd={() => setAddingPartner(true)} onUpdateKeys={setKeysFor} />
      {isAddingPartner && <NewPartnerDialog bureauName={bureau.name} onSave={addPartner} onClose={() => setAddingPartner(false)} />}
      {keysFor && (
        <PartnerKeysDialog
          partner={keysFor}
          onSave={() => {
            sampleOnly();
            setKeysFor(null);
          }}
          onClose={() => setKeysFor(null)}
        />
      )}

      {pending && <ConfirmDialog {...pending.copy} icon={BureausIcon} summary={pending.summary} onConfirm={finish} onClose={() => setPending(null)} />}
    </div>
  );
}

"use client";

import type { ReactNode } from "react";
import { CopyIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PartnerConnection } from "@/features/partner/partner.types";
import { formatDay, formatTime } from "@/lib/date";
import { toast } from "@/lib/toast";

function SetupRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 py-2.5">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center justify-between gap-2 text-[13px]">{children}</dd>
    </div>
  );
}

function Saved({ isSaved }: { isSaved: boolean }) {
  if (isSaved) return <span className="rounded-full bg-success px-2 py-0.5 text-[11px] font-medium text-success-foreground">Saved</span>;
  return <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-medium text-warning-foreground">Missing</span>;
}

/** The technical side of a connection, for whoever sets it up. Nothing here is needed day to day. */
export function PartnerSetup({ partner, onEditKeys }: { partner: PartnerConnection; onEditKeys: (partner: PartnerConnection) => void }) {
  const isOurs = partner.managedBy === "TENANT";

  const copyWebhook = async () => {
    if (!partner.webhookUrl) return;
    await navigator.clipboard.writeText(partner.webhookUrl);
    toast.success("Webhook URL copied");
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-muted-foreground">
        {isOurs ? "Your team set this connection up." : "Gomindz set this connection up and keeps it running."} Only admins see these details.
      </p>

      <dl className="divide-y rounded-xl border px-4">
        <SetupRow label="Provider code"><span className="font-mono text-xs">{partner.providerKey}</span></SetupRow>
        <SetupRow label="Account reference"><span className="truncate font-mono text-xs">{partner.accountRef ?? "—"}</span></SetupRow>
        <SetupRow label="API keys">
          {partner.needsCredentials ? <Saved isSaved={partner.hasCredentials} /> : <span className="text-muted-foreground">Not needed</span>}
          {isOurs && partner.needsCredentials && <Button variant="ghost" size="sm" onClick={() => onEditKeys(partner)}>{partner.hasCredentials ? "Replace" : "Add"}</Button>}
        </SetupRow>
        <SetupRow label="Webhook secret">
          {partner.needsWebhookSecret ? <Saved isSaved={partner.hasWebhookSecret} /> : <span className="text-muted-foreground">This provider sends none</span>}
          {isOurs && partner.needsWebhookSecret && <Button variant="ghost" size="sm" onClick={() => onEditKeys(partner)}>{partner.hasWebhookSecret ? "Replace" : "Add"}</Button>}
        </SetupRow>
        {partner.webhookUrl && (
          <SetupRow label="Webhook URL">
            <span className="truncate font-mono text-xs">{partner.webhookUrl}</span>
            <Button variant="ghost" size="icon-sm" aria-label="Copy webhook URL" onClick={copyWebhook}><CopyIcon /></Button>
          </SetupRow>
        )}
      </dl>

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-medium text-muted-foreground">Last error</h3>
        {!partner.lastIssue && <p className="text-[13px] text-muted-foreground">No errors reported.</p>}
        {partner.lastIssue && (
          <div className="rounded-xl border border-destructive/30 bg-critical/60 px-4 py-3">
            <p className="font-mono text-xs text-critical-foreground">{partner.lastIssue.code}</p>
            <p className="mt-1.5 text-[13px] leading-relaxed">{partner.lastIssue.detail}</p>
            <p className="mt-2 text-xs text-muted-foreground">{formatDay(partner.lastIssue.at)}, {formatTime(partner.lastIssue.at)} UTC</p>
          </div>
        )}
      </section>
    </div>
  );
}

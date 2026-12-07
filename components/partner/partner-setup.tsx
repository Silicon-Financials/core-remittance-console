import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { PartnerRow } from "@/features/partner/partner.types";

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

/** The technical side of a connection, for whoever sets it up. Only the rows this partner needs are listed. */
export function PartnerSetup({ partner, onEditKeys }: { partner: PartnerRow; onEditKeys: (partner: PartnerRow) => void }) {
  // Gomindz-managed accounts are read-only here: the API refuses the bureau's changes to them.
  const isOurs = partner.managedBy === "TENANT";
  const needsNothing = !partner.needsCredentials && !partner.needsWebhookSecret;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[13px] text-muted-foreground">
        {isOurs ? "Your team keeps this connection’s keys up to date." : "Gomindz set this connection up and keeps it running."} Only admins see these details.
      </p>

      <dl className="divide-y rounded-xl border px-4">
        <SetupRow label="Provider code"><span className="font-mono text-xs">{partner.providerKey}</span></SetupRow>
        <SetupRow label="Account reference"><span className="truncate font-mono text-xs">{partner.accountRef ?? "—"}</span></SetupRow>
        {partner.needsCredentials && (
          <SetupRow label="API keys">
            <Saved isSaved={partner.hasCredentials} />
            {isOurs && <Button variant="ghost" size="sm" onClick={() => onEditKeys(partner)}>{partner.hasCredentials ? "Replace" : "Add"}</Button>}
          </SetupRow>
        )}
        {partner.needsWebhookSecret && (
          <SetupRow label="Webhook secret">
            <Saved isSaved={partner.hasWebhookSecret} />
            {isOurs && <Button variant="ghost" size="sm" onClick={() => onEditKeys(partner)}>{partner.hasWebhookSecret ? "Replace" : "Add"}</Button>}
          </SetupRow>
        )}
      </dl>
      {needsNothing && <p className="text-[13px] text-muted-foreground">This partner needs no keys.</p>}
    </div>
  );
}

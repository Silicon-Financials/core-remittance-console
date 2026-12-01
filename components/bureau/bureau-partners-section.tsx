import { PlusIcon } from "lucide-react";

import { PartnerMark } from "@/components/partner/partner-mark";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { PARTNER_STATE } from "@/features/partner/partner.labels";
import { partnerState } from "@/features/partner/partner.rules";
import type { PartnerConnection } from "@/features/partner/partner.types";

interface BureauPartnersSectionProps {
  partners: PartnerConnection[];
  onAdd: () => void;
  onUpdateKeys: (partner: PartnerConnection) => void;
}

/** Partner accounts Gomindz runs for this bureau; the bureau sees them but can't change their setup. */
export function BureauPartnersSection({ partners, onAdd, onUpdateKeys }: BureauPartnersSectionProps) {
  const footer = <Button size="sm" variant="outline" onClick={onAdd}><PlusIcon />Add partner account</Button>;

  return (
    <SettingsSection title="Partner accounts" description="Accounts Gomindz manages for this bureau. API keys and webhook secrets set here are never shown again." footer={footer}>
      {partners.length === 0 && <p className="text-xs text-muted-foreground">Gomindz manages no partner accounts for this bureau.</p>}
      {partners.length > 0 && (
        <ul className="divide-y divide-border/60 rounded-lg border border-border/60">
          {partners.map((partner) => {
            const state = PARTNER_STATE[partnerState(partner)];
            const keysMissing = partner.needsCredentials && !partner.hasCredentials;
            return (
              <li key={partner.id} className="flex items-center gap-3 px-3.5 py-3">
                <PartnerMark partner={partner} className="size-8" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-medium">{partner.label}</span>
                  <span className="mt-0.5 block font-mono text-xs text-muted-foreground">{partner.providerKey} · {partner.accountRef ?? "no account ref"}</span>
                </span>
                <span className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${state.tone}`}>
                  <span className={`size-1.5 rounded-full ${state.dot}`} />{state.label}
                </span>
                <Button size="sm" variant={keysMissing ? "default" : "outline"} onClick={() => onUpdateKeys(partner)}>{keysMissing ? "Add keys" : "Replace keys"}</Button>
              </li>
            );
          })}
        </ul>
      )}
    </SettingsSection>
  );
}

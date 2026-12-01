"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PartnerConnectionsIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { SAMPLE_CORRIDORS, SAMPLE_ROUTES } from "@/features/corridor/corridor.sample";
import { PAUSE_PARTNER } from "@/features/partner/partner.actions";
import { PARTNER_ROLE } from "@/features/partner/partner.labels";
import { partnerUsage } from "@/features/partner/partner.rules";
import { SAMPLE_PARTNERS } from "@/features/partner/partner.sample";
import type { NextActionKind, PartnerConnection, PartnerRole } from "@/features/partner/partner.types";
import { toast } from "@/lib/toast";
import { PartnerKeysDialog } from "./partner-keys-dialog";
import { type PartnerTab, PartnerSheet } from "./partner-sheet";
import { PartnerTile } from "./partner-tile";

const ROLES: PartnerRole[] = ["COLLECTS", "PAYS_OUT"];
const usageOf = (partnerId: string) => partnerUsage(partnerId, SAMPLE_CORRIDORS, (corridorId) => SAMPLE_ROUTES[corridorId] ?? []);

export function PartnersView() {
  const [opened, setOpened] = useState<PartnerConnection | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [tab, setTab] = useState<PartnerTab>("overview");
  const [toPause, setToPause] = useState<PartnerConnection | null>(null);

  const open = (partner: PartnerConnection, startTab: PartnerTab = "overview") => {
    setOpened(partner);
    setTab(startTab);
    setSheetOpen(true);
  };

  const act = (partner: PartnerConnection, kind: NextActionKind) => {
    if (kind === "FINISH_SETUP") open(partner, "setup");
    if (kind === "ADD_SETTLEMENT") open(partner, "overview");
    if (kind === "CONTACT") toast("Sample data: this would start a message to Gomindz support");
    if (kind === "TURN_ON") toast("Sample data: nothing was sent");
  };

  // The sheet closes first, so the confirmation never sits on top of it.
  const askToPause = (partner: PartnerConnection) => {
    setSheetOpen(false);
    setToPause(partner);
  };

  const pause = () => {
    toast("Sample data: nothing was sent");
    setToPause(null);
  };

  const [keysFor, setKeysFor] = useState<PartnerConnection | null>(null);
  // Same rule as pausing: the sheet closes before the keys dialog opens.
  const editKeys = (partner: PartnerConnection) => {
    setSheetOpen(false);
    setKeysFor(partner);
  };
  const saveKeys = () => {
    toast("Sample data: nothing was sent");
    setKeysFor(null);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Partners" description="The companies that move money for you: who collects it from senders, and who pays it out." />
      {ROLES.map((role) => {
        const partners = SAMPLE_PARTNERS.filter((partner) => partner.roles.includes(role));
        if (partners.length === 0) return null;
        return (
          <section key={role} aria-labelledby={`partners-${role}`} className="flex flex-col gap-3">
            <div className="flex items-baseline gap-2">
              <h2 id={`partners-${role}`} className="text-base font-medium">{PARTNER_ROLE[role].heading}</h2>
              <span className="text-sm text-muted-foreground tabular-nums">{partners.length}</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {partners.map((partner) => (
                <PartnerTile key={partner.id} partner={partner} role={role} usage={usageOf(partner.id)} onOpen={open} onAction={act} />
              ))}
            </div>
          </section>
        );
      })}
      {opened && (
        <PartnerSheet
          partner={opened}
          usage={usageOf(opened.id)}
          tab={tab}
          isOpen={isSheetOpen}
          onTabChange={setTab}
          onOpenChange={setSheetOpen}
          onAction={act}
          onPause={askToPause}
          onEditKeys={editKeys}
        />
      )}
      {keysFor && <PartnerKeysDialog partner={keysFor} onSave={saveKeys} onClose={() => setKeysFor(null)} />}
      {toPause && (
        <ConfirmDialog {...PAUSE_PARTNER} icon={PartnerConnectionsIcon} summary={toPause.label} onConfirm={pause} onClose={() => setToPause(null)} />
      )}
    </div>
  );
}

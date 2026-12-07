"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PartnerConnectionsIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { PAUSE_PARTNER } from "@/features/partner/partner.actions";
import { usePartners, useSavePartnerKeys, useSaveSettlementTerms, useSetPartnerStatus } from "@/features/partner/partner.hooks";
import type { NextActionKind, PartnerRow, PartnerSecrets } from "@/features/partner/partner.types";
import { PartnerKeysDialog } from "./partner-keys-dialog";
import { type PartnerTab, PartnerSheet } from "./partner-sheet";
import { PartnerTile } from "./partner-tile";

export function PartnersView() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [tab, setTab] = useState<PartnerTab>("overview");
  const [toPause, setToPause] = useState<PartnerRow | null>(null);
  const [keysFor, setKeysFor] = useState<PartnerRow | null>(null);
  const partners = usePartners({ page, limit });
  const setStatus = useSetPartnerStatus();
  const saveTerms = useSaveSettlementTerms();
  const saveKeys = useSavePartnerKeys();

  const rows = partners.data?.data ?? [];
  // Read from the list, so the open sheet shows the partner as last saved.
  const opened = rows.find((partner) => partner.id === openedId);
  const isSaving = setStatus.isPending || saveTerms.isPending;

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const open = (partner: PartnerRow, startTab: PartnerTab = "overview") => {
    setOpenedId(partner.id);
    setTab(startTab);
    setSheetOpen(true);
  };

  const act = (partner: PartnerRow, kind: NextActionKind) => {
    if (kind === "FINISH_SETUP") open(partner, "setup");
    if (kind === "ADD_SETTLEMENT") open(partner, "overview");
    if (kind === "TURN_ON") setStatus.mutate({ partnerId: partner.id, status: "ACTIVE" });
  };

  // The sheet closes first, so neither the confirmation nor the keys dialog sits on top of it.
  const askToPause = (partner: PartnerRow) => {
    setSheetOpen(false);
    setToPause(partner);
  };
  const editKeys = (partner: PartnerRow) => {
    setSheetOpen(false);
    setKeysFor(partner);
  };

  const pause = () => {
    if (toPause) setStatus.mutate({ partnerId: toPause.id, status: "DISABLED" });
    setToPause(null);
  };

  const storeKeys = (partner: PartnerRow, secrets: PartnerSecrets) =>
    saveKeys.mutate(
      { partnerId: partner.id, secrets },
      {
        // Closing unmounts the form, which drops what was typed. It stays open on a failure, to fix and retry.
        onSuccess: () => setKeysFor(null),
        // Either way the keys leave the mutation's state: its variables, and the failed request held in its error.
        onSettled: () => saveKeys.reset(),
      },
    );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Partners" description="The companies that move money for you, and what each one is set up to do." />
      {!partners.data && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={partners.isPending} isError={partners.isError} what="your partners" onRetry={() => partners.refetch()} />
        </Card>
      )}
      {partners.data && rows.length === 0 && (
        <Card className="gap-0 py-0">
          <PanelEmpty title="No partners yet" detail="Gomindz sets up partner accounts for your bureau. They show here once one is added." />
        </Card>
      )}
      {partners.data && rows.length > 0 && (
        // Dimmed while the next page replaces the one still showing.
        <div className={`flex flex-col gap-4 transition-opacity ${partners.isPlaceholderData ? "opacity-60" : ""}`}>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((partner) => <PartnerTile key={partner.id} partner={partner} isBusy={isSaving} onOpen={open} onAction={act} />)}
          </div>
          <Card className="gap-0 py-0 [&>div]:border-t-0">
            <Pager page={page} limit={limit} total={partners.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />
          </Card>
        </div>
      )}
      {opened && (
        <PartnerSheet
          partner={opened}
          tab={tab}
          isOpen={isSheetOpen}
          isSaving={isSaving}
          onTabChange={setTab}
          onOpenChange={setSheetOpen}
          onAction={act}
          onSaveTerms={(partner, settlementCycleDays) => saveTerms.mutate({ partnerId: partner.id, settlementCycleDays })}
          onPause={askToPause}
          onEditKeys={editKeys}
        />
      )}
      {keysFor && (
        <PartnerKeysDialog partner={keysFor} isSaving={saveKeys.isPending} onSave={(secrets) => storeKeys(keysFor, secrets)} onClose={() => setKeysFor(null)} />
      )}
      {toPause && (
        <ConfirmDialog {...PAUSE_PARTNER} icon={PartnerConnectionsIcon} summary={toPause.label} onConfirm={pause} onClose={() => setToPause(null)} />
      )}
    </div>
  );
}

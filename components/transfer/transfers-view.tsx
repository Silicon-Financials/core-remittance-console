"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { TransfersIcon } from "@/components/icons/operations-icons";
import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TRANSFER_ACTIONS, type TransferAction } from "@/features/transfer/transfer.actions";
import { useTransferAction, useTransfers } from "@/features/transfer/transfer.hooks";
import type { TransferRow, TransferStatus } from "@/features/transfer/transfer.types";
import { useDebounce } from "@/hooks/use-debounce";
import { formatMinor } from "@/lib/money";
import { TransferDialog } from "./transfer-dialog";
import { TransferTable } from "./transfer-table";
import { TransferToolbar, type TransferPeriod } from "./transfer-toolbar";

const PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;
const DAY_MS = 86_400_000;

function TransferSummary({ row }: { row: TransferRow }) {
  return (
    <>
      {formatMinor(row.receiveAmountMinor, row.receiveCurrency)} {row.receiveCurrency}
      <span className="text-muted-foreground"> to {row.beneficiaryName}</span>
    </>
  );
}

export function TransfersView() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TransferStatus | null>(null);
  const [period, setPeriod] = useState<TransferPeriod>("any");
  // Fixed when the period is picked: computing it per render would change the query key every time.
  const [from, setFrom] = useState<string | null>(null);
  const [opened, setOpened] = useState<TransferRow | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<TransferAction | null>(null);
  const runAction = useTransferAction();

  const reference = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const transfers = useTransfers({ status, from, reference, customerId: null }, PAGE_SIZE);
  const rows = transfers.data?.pages.flatMap((page) => page.data) ?? [];

  const changePeriod = (next: TransferPeriod) => {
    setPeriod(next);
    if (next === "any") setFrom(null);
    else setFrom(new Date(Date.now() - Number(next) * DAY_MS).toISOString());
  };

  const openTransfer = (row: TransferRow) => {
    setOpened(row);
    setOpen(true);
  };

  // The record closes first, so the confirmation never stacks on it.
  const startAction = (action: TransferAction) => {
    setOpen(false);
    setPendingAction(action);
  };

  const confirmAction = (reason: string | null) => {
    if (opened && pendingAction && reason) runAction.mutate({ transferId: opened.id, action: pendingAction, reason });
    setPendingAction(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Transfers" description="Every transfer in this bureau, newest first." />
      <div className="flex flex-col gap-2">
        <TransferToolbar search={search} status={status} period={period} onSearchChange={setSearch} onStatusChange={setStatus} onPeriodChange={changePeriod} />
        <Card className="gap-0 py-0">
          <ListStatus isPending={transfers.isPending} isError={transfers.isError} what="your transfers" onRetry={() => transfers.refetch()} />
          {transfers.data && (
            // Dimmed while a new filter replaces the rows still showing.
            <div className={transfers.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
              <TransferTable rows={rows} onOpen={openTransfer} />
              {transfers.hasNextPage && (
                <div className="flex justify-center border-t py-2">
                  <Button variant="ghost" size="sm" disabled={transfers.isFetchingNextPage} onClick={() => transfers.fetchNextPage()}>
                    {transfers.isFetchingNextPage ? "Loading…" : "Load more"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
      {/* `opened` outlives `isOpen`, so the content stays put while the dialog animates out. */}
      {opened && <TransferDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} onAction={startAction} />}
      {opened && pendingAction && (
        <ConfirmDialog
          {...TRANSFER_ACTIONS[pendingAction]}
          icon={TransfersIcon}
          summary={<TransferSummary row={opened} />}
          onConfirm={confirmAction}
          onClose={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}

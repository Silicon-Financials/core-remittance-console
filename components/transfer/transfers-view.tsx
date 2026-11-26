"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { TransfersIcon } from "@/components/icons/operations-icons";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { Card } from "@/components/ui/card";
import { SAMPLE_NOW, SAMPLE_TRANSFER_ROWS } from "@/features/transfer/transfer.sample";
import { TRANSFER_ACTIONS, type TransferAction } from "@/features/transfer/transfer.actions";
import type { TransferRow, TransferStatus } from "@/features/transfer/transfer.types";
import { formatMinor } from "@/lib/money";
import { matchesSearch } from "@/lib/search";
import { toast } from "@/lib/toast";
import { TransferDialog } from "./transfer-dialog";
import { TransferTable } from "./transfer-table";
import { TransferToolbar, type TransferPeriod } from "./transfer-toolbar";

const DAY = 86_400_000;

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
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [opened, setOpened] = useState<TransferRow | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<TransferAction | null>(null);

  const from = period === "any" ? 0 : SAMPLE_NOW - Number(period) * DAY;
  const matches = SAMPLE_TRANSFER_ROWS.filter((row) => {
    if (status !== null && row.status !== status) return false;
    if (!matchesSearch(search, [row.reference, row.customer.legalName, row.beneficiaryName])) return false;
    return Date.parse(row.createdAt) >= from;
  });
  const rows = matches.slice((page - 1) * limit, page * limit);

  const changeSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };

  const changeStatus = (next: TransferStatus | null) => {
    setStatus(next);
    setPage(1);
  };

  const changePeriod = (next: TransferPeriod) => {
    setPeriod(next);
    setPage(1);
  };

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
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

  const finishAction = () => {
    toast("Sample data: nothing was sent");
    setPendingAction(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Transfers" description="Every transfer in this bureau, newest first." />
      <div className="flex flex-col gap-2">
        <TransferToolbar
          search={search}
          status={status}
          period={period}
          onSearchChange={changeSearch}
          onStatusChange={changeStatus}
          onPeriodChange={changePeriod}
        />
        <Card className="gap-0 py-0">
          <TransferTable rows={rows} onOpen={openTransfer} />
          <Pager page={page} limit={limit} total={matches.length} onPageChange={setPage} onLimitChange={changeLimit} />
        </Card>
      </div>
      {/* `opened` outlives `isOpen`, so the content stays put while the dialog animates out. */}
      {opened && <TransferDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} onAction={startAction} />}
      {opened && pendingAction && (
        <ConfirmDialog
          {...TRANSFER_ACTIONS[pendingAction]}
          icon={TransfersIcon}
          summary={<TransferSummary row={opened} />}
          onConfirm={finishAction}
          onClose={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}

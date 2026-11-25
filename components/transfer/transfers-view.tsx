"use client";

import { useState } from "react";

import { CursorPager } from "@/components/cursor-pager";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { SAMPLE_NOW, SAMPLE_TRANSFER_ROWS } from "@/features/transfer/transfer.sample";
import type { TransferRow, TransferStatus } from "@/features/transfer/transfer.types";
import { TransferDialog } from "./transfer-dialog";
import { TransferTable } from "./transfer-table";
import { TransferToolbar, type TransferPeriod } from "./transfer-toolbar";

const DAY = 86_400_000;

export function TransfersView() {
  const [status, setStatus] = useState<TransferStatus | null>(null);
  const [period, setPeriod] = useState<TransferPeriod>("any");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [opened, setOpened] = useState<TransferRow | null>(null);
  const [isOpen, setOpen] = useState(false);

  const from = period === "any" ? 0 : SAMPLE_NOW - Number(period) * DAY;
  const matches = SAMPLE_TRANSFER_ROWS.filter((row) => {
    if (status !== null && row.status !== status) return false;
    return Date.parse(row.createdAt) >= from;
  });
  const rows = matches.slice((page - 1) * limit, page * limit);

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

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Transfers" description="Every transfer in this bureau, newest first." />
      <div className="flex flex-col gap-2">
        <TransferToolbar
          status={status}
          period={period}
          onStatusChange={changeStatus}
          onPeriodChange={changePeriod}
        />
        <Card className="gap-0 py-0">
          <TransferTable rows={rows} onOpen={openTransfer} />
          <CursorPager
            page={page}
            limit={limit}
            count={rows.length}
            hasNextPage={matches.length > page * limit}
            onPrevious={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
            onLimitChange={changeLimit}
          />
        </Card>
      </div>
      {/* `opened` outlives `isOpen`, so the content stays put while the dialog animates out. */}
      {opened && <TransferDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

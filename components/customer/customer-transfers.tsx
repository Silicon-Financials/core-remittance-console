"use client";

import { ListStatus } from "@/components/list-status";
import { PanelEmpty } from "@/components/panel-empty";
import { TransferStatusLabel } from "@/components/transfer/transfer-status";
import { Button } from "@/components/ui/button";
import { useTransfers } from "@/features/transfer/transfer.hooks";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

const PAGE_SIZE = 10;

export function CustomerTransfers({ customerId }: { customerId: string }) {
  const transfers = useTransfers({ status: null, from: null, reference: "", customerId }, PAGE_SIZE);

  if (!transfers.data) {
    return <ListStatus isPending={transfers.isPending} isError={transfers.isError} what="their transfers" onRetry={() => transfers.refetch()} />;
  }

  const rows = transfers.data.pages.flatMap((page) => page.data);
  if (rows.length === 0) return <PanelEmpty title="No transfers yet" detail="They appear once the customer sends." />;

  return (
    <ul className="flex flex-col">
      {rows.map((transfer) => (
        <li key={transfer.id} className="flex items-center gap-3 border-b py-2.5 text-[13px] last:border-b-0">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate">to {transfer.beneficiaryName}</p>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{transfer.reference}</p>
          </div>
          <TransferStatusLabel status={transfer.status} />
          <div className="w-32 text-right leading-tight tabular-nums">
            <p>{formatMinor(transfer.receiveAmountMinor, transfer.receiveCurrency)} {transfer.receiveCurrency}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{formatDay(transfer.createdAt)}</p>
          </div>
        </li>
      ))}
      {transfers.hasNextPage && (
        <li className="pt-3">
          <Button variant="outline" size="sm" disabled={transfers.isFetchingNextPage} onClick={() => transfers.fetchNextPage()}>Show more</Button>
        </li>
      )}
    </ul>
  );
}

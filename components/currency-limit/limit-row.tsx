import { ChevronRightIcon } from "lucide-react";

import { CAP_BELOW_TRANSFER_WARNING, currencyName } from "@/features/currency-limit/currency-limit.labels";
import { isCapBelowLargestTransfer } from "@/features/currency-limit/currency-limit.rules";
import type { CurrencyCap } from "@/features/currency-limit/currency-limit.types";
import { formatMinor } from "@/lib/money";

interface LimitRowProps {
  cap: CurrencyCap;
  /** Absent for read-only roles: the row is then plain text. */
  onOpen?: (cap: CurrencyCap) => void;
}

const ROW_CLASS = "grid min-h-[72px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-3 text-start @2xl/limits:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_6rem]";

export function LimitRow({ cap, onOpen }: LimitRowProps) {
  const { sendCurrency, limit, corridorCount, largestMaxSendMinor } = cap;
  const isBelowLargestTransfer = limit !== null && isCapBelowLargestTransfer(BigInt(limit.max24hMinor), largestMaxSendMinor);

  let usedBy = "No corridor sends in it";
  if (corridorCount === 1) usedBy = "Sent by 1 corridor";
  if (corridorCount > 1) usedBy = `Sent by ${corridorCount} corridors`;

  const content = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-muted font-mono text-xs font-medium">{sendCurrency}</span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-medium">{currencyName(sendCurrency)}</span>
          <span className="mt-1 block truncate text-xs text-muted-foreground">{usedBy}</span>
          {limit && (
            <span className="mt-1 block text-xs text-muted-foreground tabular-nums @2xl/limits:hidden">
              {formatMinor(limit.max24hMinor, sendCurrency)} a day · {formatMinor(limit.max30dMinor, sendCurrency)} over 30 days
            </span>
          )}
          {isBelowLargestTransfer && <span className="mt-1 block text-xs text-warning-foreground">{CAP_BELOW_TRANSFER_WARNING}</span>}
        </span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @2xl/limits:block">
        {limit ? formatMinor(limit.max24hMinor, sendCurrency) : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Rolling 24 hours</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @2xl/limits:block">
        {limit ? formatMinor(limit.max30dMinor, sendCurrency) : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Rolling 30 days</span>
      </span>
      <span className="flex items-center justify-end gap-2">
        {!limit && <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-medium text-warning-foreground">Not set</span>}
        {onOpen && <ChevronRightIcon className="size-4 text-muted-foreground" />}
      </span>
    </>
  );

  if (!onOpen) return <div className={ROW_CLASS}>{content}</div>;
  return (
    <button type="button" onClick={() => onOpen(cap)} className={`${ROW_CLASS} outline-none hover:bg-muted/40 focus-visible:bg-muted/60`}>
      {content}
    </button>
  );
}

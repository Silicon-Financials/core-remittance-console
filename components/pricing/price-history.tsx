"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePriceHistory } from "@/features/pricing/pricing.hooks";
import { PRICE_STATE, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import type { PriceBoardRow, PriceHistoryRow } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface PriceHistoryProps {
  route: PriceBoardRow;
  onWithdraw: (version: PriceHistoryRow) => void;
}

/** Every version published for the route, newest start first. Versions never change; only withdrawal moves them. */
export function PriceHistory({ route, onWithdraw }: PriceHistoryProps) {
  const history = usePriceHistory(route);
  const { sendCurrency, receiveCurrency } = route.corridor;
  const versions = history.data ? history.data.pages.flatMap((page) => page.data) : [];

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">History</h3>
      {history.isPending && <Skeleton className="h-28 rounded-xl" />}
      {history.isError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-4 text-[13px] text-muted-foreground">
          We couldn’t load this route’s history.
          <Button variant="outline" size="sm" onClick={() => history.refetch()}>Try again</Button>
        </div>
      )}
      {history.data && versions.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-5 text-center text-[13px] text-muted-foreground">No price has been published for this route.</p>
      )}
      {versions.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {versions.map((version) => {
            const badge = PRICE_STATE[version.state];
            // Only a price that is quoted now, or will be, is worth withdrawing.
            const canWithdraw = version.state === "CURRENT" || version.state === "SCHEDULED";
            return (
              <li key={version.id} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[13px] font-medium tabular-nums">
                    {formatRate(version.customerRate)} {receiveCurrency}
                    <span className="font-normal text-muted-foreground"> · {formatMinor(version.fixedFeeMinor, sendCurrency)} + {formatBps(version.feeBps)}</span>
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground tabular-nums">{formatDay(version.validFrom)} – {formatDay(version.validUntil)}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.tone}`}>{badge.label}</span>
                {canWithdraw && <Button variant="outline" size="sm" onClick={() => onWithdraw(version)}>Withdraw</Button>}
              </li>
            );
          })}
        </ul>
      )}
      {history.hasNextPage && (
        <Button variant="ghost" size="sm" className="self-center" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>
          {history.isFetchingNextPage ? "Loading…" : "Show older prices"}
        </Button>
      )}
    </div>
  );
}

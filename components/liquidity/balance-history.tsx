"use client";

import { useMemo } from "react";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { Button } from "@/components/ui/button";
import { useLiquiditySnapshots } from "@/features/liquidity/liquidity.hooks";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { exponentOf } from "@/lib/money";
import { balanceHistoryOptions } from "./balance-history.options";

const HEIGHT = 220;

/** Each point is a real balance reading at its own time: syncs are not evenly spaced. */
export function BalanceHistory({ account }: { account: LiquidityAccount }) {
  const ink = useChartInk();
  const snapshots = useLiquiditySnapshots(account.id);
  // Chart units only; amounts shown as text stay digit strings.
  const scale = 10 ** exponentOf(account.currency);
  const bufferMajor = Number(account.bufferMinor) / scale;
  const options = useMemo(() => balanceHistoryOptions(ink, bufferMajor), [ink, bufferMajor]);

  const readings = useMemo(() => snapshots.data?.pages.flatMap((page) => page.data) ?? [], [snapshots.data]);
  const series = useMemo(() => {
    // The API sends newest first; the chart reads left to right.
    const oldestFirst = [...readings].reverse();
    const reported = oldestFirst.map((reading) => ({ x: Date.parse(reading.cutoffAt), y: Number(reading.reportedMinor) / scale }));
    const estimated = [];
    for (const reading of oldestFirst) {
      if (reading.estimatedMinor !== null) estimated.push({ x: Date.parse(reading.cutoffAt), y: Number(reading.estimatedMinor) / scale });
    }
    return [
      { name: "Partner reported", data: reported },
      { name: "Our estimate", data: estimated },
    ];
  }, [readings, scale]);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium">Balance history</h3>
        {snapshots.hasNextPage && (
          <Button variant="ghost" size="sm" disabled={snapshots.isFetchingNextPage} onClick={() => snapshots.fetchNextPage()}>Load older</Button>
        )}
      </div>
      <ul className="mt-2 flex gap-4 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-chart-1" />Partner reported</li>
        <li className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-muted-foreground" />Our estimate</li>
        <li className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-amber-500" />Buffer</li>
      </ul>
      {snapshots.isError && <p className="mt-3 text-[13px] text-muted-foreground">Balance history could not be loaded.</p>}
      {!snapshots.isError && (
        <div className="mt-1" style={{ height: HEIGHT }}>
          <ApexChart type="area" height={HEIGHT} width="100%" options={options} series={series} />
        </div>
      )}
    </div>
  );
}

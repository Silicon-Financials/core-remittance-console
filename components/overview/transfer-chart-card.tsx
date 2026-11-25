"use client";

import { useState } from "react";

import { TransfersIcon } from "@/components/icons/operations-icons";
import { Card } from "@/components/ui/card";
import type { TransferPoint, OverviewRange } from "@/features/overview/overview.types";
import { FlowChart } from "./flow-chart";
import { Segmented } from "./segmented";
import { VolumeChart } from "./volume-chart";

const AMOUNT = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

type ChartView = "volume" | "flow";

const VIEWS: { value: ChartView; label: string }[] = [
  { value: "volume", label: "Volume" },
  { value: "flow", label: "Flow" },
];

export function TransferChartCard({ points, range }: { points: TransferPoint[]; range: OverviewRange }) {
  const [view, setView] = useState<ChartView>("volume");
  // Sample totals; the API returns these aggregated once wired.
  const total = points.reduce((sum, point) => sum + point.volume, 0);
  const previous = points.reduce((sum, point) => sum + point.previousVolume, 0);
  const change = total - previous;
  const changePercent = ((change / previous) * 100).toFixed(1);
  const sign = change > 0 ? "+" : "";

  return (
    <Card className="min-w-0 gap-4 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
              <TransfersIcon />
            </span>
            <div className="leading-tight">
              <p className="flex items-center gap-2 text-base font-medium">
                Payouts
                <span className="inline-flex items-center gap-1 rounded-full border px-1.5 text-[10px] leading-4 tracking-wide text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-amber-500" />
                  SAMPLE
                </span>
              </p>
              <p className="text-xs text-muted-foreground">Payout volume, GMD</p>
            </div>
          </div>
          <p className="mt-2 flex items-baseline gap-3">
            <span className="text-[34px] leading-none font-semibold tracking-tight tabular-nums">{AMOUNT.format(total)}</span>
            <span className={`text-[13px] tabular-nums ${change >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
              {sign}{AMOUNT.format(change)} &nbsp;{sign}{changePercent}%
            </span>
          </p>
        </div>
        <Segmented label="Chart view" value={view} options={VIEWS} onChange={setView} />
      </div>
      {view === "volume" ? <VolumeChart points={points} range={range} /> : <FlowChart points={points} range={range} />}
    </Card>
  );
}

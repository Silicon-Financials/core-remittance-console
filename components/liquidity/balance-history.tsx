"use client";

import { useMemo } from "react";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import type { BalancePoint } from "@/features/liquidity/liquidity.types";
import { balanceHistoryOptions } from "./balance-history.options";

const HEIGHT = 220;

export function BalanceHistory({ points, bufferMajor }: { points: BalancePoint[]; bufferMajor: number }) {
  const ink = useChartInk();
  const options = useMemo(() => balanceHistoryOptions(ink, bufferMajor), [ink, bufferMajor]);
  const series = useMemo(
    () => [
      { name: "Partner reported", data: points.map((point) => ({ x: Date.parse(point.at), y: point.reported })) },
      { name: "Our estimate", data: points.map((point) => ({ x: Date.parse(point.at), y: point.estimated })) },
    ],
    [points],
  );

  return (
    <div>
      <ul className="flex gap-4 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded-full bg-chart-1" />Partner reported</li>
        <li className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-muted-foreground" />Our estimate</li>
        <li className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-amber-500" />Buffer</li>
      </ul>
      <div className="mt-1" style={{ height: HEIGHT }}>
        <ApexChart type="area" height={HEIGHT} width="100%" options={options} series={series} />
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { useIsMobile } from "@/hooks/use-mobile";
import type { OverviewRange, TransferPoint } from "@/features/overview/overview.types";
import { pointTitle } from "./chart-axis";
import { volumeOptions } from "./volume-chart.options";

const HEIGHT = 216;
const AMOUNT = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

export function VolumeChart({ points, range }: { points: TransferPoint[]; range: OverviewRange }) {
  const ink = useChartInk();
  const isNarrow = useIsMobile();
  const [hovered, setHovered] = useState<number | null>(null);

  // Rebuilding options on hover would redraw the chart under the pointer.
  const options = useMemo(
    () => volumeOptions({ points, range, ink, isNarrow, onHover: setHovered }),
    [points, range, ink, isNarrow],
  );
  const series = useMemo(
    () => [
      { name: "Paid out", data: points.map((point, x) => ({ x, y: point.volume })) },
      { name: "Previous period", data: points.map((point, x) => ({ x, y: point.previousVolume })) },
    ],
    [points],
  );

  const current = points[hovered ?? points.length - 1] ?? points[points.length - 1];
  const peak = Math.max(...points.map((point) => point.volume));

  return (
    // Apex only tracks hover with its tooltip on; the readout row replaces the box.
    <div className="[&_.apexcharts-tooltip]:hidden!">
      <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums [&_dt]:text-muted-foreground [&>div]:flex [&>div]:items-center [&>div]:gap-1.5">
        <div>
          <span className="h-0.5 w-3 rounded-full bg-chart-1" />
          <dt>Paid out</dt>
          <dd className="font-medium">{AMOUNT.format(current.volume)}</dd>
        </div>
        <div>
          <span className="w-3 border-t-2 border-dashed border-muted-foreground" />
          <dt>Previous</dt>
          <dd>{AMOUNT.format(current.previousVolume)}</dd>
        </div>
        <div><dt>Transfers</dt><dd>{current.paid}</dd></div>
        <div className="text-muted-foreground">{pointTitle(current, range)}</div>
        <div className="ms-auto text-amber-700 dark:text-amber-300">Peak {AMOUNT.format(peak)}</div>
      </dl>
      <div className="mt-1" style={{ height: HEIGHT }}>
        <ApexChart type="area" height={HEIGHT} width="100%" options={options} series={series} />
      </div>
    </div>
  );
}

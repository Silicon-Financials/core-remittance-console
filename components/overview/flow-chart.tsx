"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, SEPARATORS_BEHIND, useChartInk, type ChartInk } from "@/components/charts/apex-chart";
import { useIsMobile } from "@/hooks/use-mobile";
import type { TransferPoint, OverviewRange } from "@/features/overview/overview.types";
import { groupStarts, pointTitle, tickLabel } from "./chart-axis";

const HEIGHT = 242;

const tooltipRow = (swatch: string, label: string, value: number) => `
  <div class="flex items-center gap-2 text-xs text-muted-foreground">
    <span class="size-2 ${swatch}"></span>
    ${label}
    <span class="ms-auto ps-6 font-medium text-foreground tabular-nums">${value}</span>
  </div>`;

const flowOptions = (points: TransferPoint[], range: OverviewRange, ink: ChartInk, isNarrow: boolean): ApexOptions => {
  const largest = Math.max(...points.flatMap((point) => [point.funded, point.paid]));
  // Multiple of three, so the six ticks land on whole numbers.
  const limit = Math.ceil(largest / 15) * 15;

  return {
    chart: {
      type: "bar", stacked: true, animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false },
      fontFamily: "var(--font-geist-sans)", background: "transparent",
      events: SEPARATORS_BEHIND,
    },
    colors: [ink.inflow, ink.outflow],
    plotOptions: { bar: { columnWidth: "96%", borderRadius: 0 } },
    // The surface-coloured stroke is the gap at zero and between columns.
    stroke: { show: true, width: 2, colors: [ink.surface] },
    fill: { opacity: 1 },
    dataLabels: { enabled: false },
    legend: { show: false },
    states: { hover: { filter: { type: "none" } }, active: { filter: { type: "none" } } },
    grid: { borderColor: ink.separator, strokeDashArray: 0, padding: { top: -10, left: 4, right: 0, bottom: 0 } },
    annotations: {
      xaxis: groupStarts(points, range).map((at) => ({ x: at, borderColor: ink.grid, strokeDashArray: 4 })),
    },
    xaxis: {
      type: "category",
      categories: points.map((point) => point.at),
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
      crosshairs: { show: true, width: "barWidth", position: "back", stroke: { width: 0 }, fill: { type: "solid", color: ink.band }, opacity: 1 },
      labels: {
        rotate: 0,
        hideOverlappingLabels: false,
        formatter: (at) => {
          const index = points.findIndex((point) => point.at === at);
          return index < 0 ? "" : tickLabel(points, range, index, isNarrow);
        },
        style: { fontSize: "11px", colors: ink.label },
      },
    },
    yaxis: {
      min: -limit,
      max: limit,
      tickAmount: 6,
      labels: { style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => String(Math.round(value)) },
    },
    tooltip: {
      shared: true,
      intersect: false,
      custom: ({ dataPointIndex }) => {
        const point = points[dataPointIndex];
        return `
          <div class="flex min-w-40 flex-col gap-2 p-3">
            <p class="text-[13px] font-medium text-foreground">${pointTitle(point, range)}</p>
            ${tooltipRow("bg-inflow", "Funded", point.funded)}
            ${tooltipRow("bg-outflow", "Paid out", point.paid)}
          </div>`;
      },
    },
  };
};

export function FlowChart({ points, range }: { points: TransferPoint[]; range: OverviewRange }) {
  const ink = useChartInk();
  const isNarrow = useIsMobile();
  const options = useMemo(() => flowOptions(points, range, ink, isNarrow), [points, range, ink, isNarrow]);
  const series = useMemo(
    () => [
      { name: "Funded", data: points.map((point) => point.funded) },
      { name: "Paid out", data: points.map((point) => -point.paid) },
    ],
    [points],
  );

  return (
    <div>
      <ul className="flex gap-4 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5"><span className="size-2 bg-inflow" />Funded</li>
        <li className="flex items-center gap-1.5"><span className="size-2 bg-outflow" />Paid out</li>
      </ul>
      <div style={{ height: HEIGHT - 22 }}>
        <ApexChart type="bar" height={HEIGHT - 22} width="100%" options={options} series={series} />
      </div>
    </div>
  );
}

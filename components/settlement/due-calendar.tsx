"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { Card } from "@/components/ui/card";
import type { DueDay } from "@/features/settlement/settlement.types";

const HEIGHT = 150;
const DAY_LABEL = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const TODAY_INDEX = 7;

export function DueCalendar({ days, overdueCount }: { days: DueDay[]; overdueCount: number }) {
  const ink = useChartInk();
  const dueToday = days[TODAY_INDEX]?.count ?? 0;
  const nextWeek = days.slice(TODAY_INDEX + 1, TODAY_INDEX + 8).reduce((sum, day) => sum + day.count, 0);

  // Dots match the bars: overdue, today, upcoming.
  const figures = [
    { label: "Overdue", value: overdueCount, dot: "bg-red-500" },
    { label: "Due today", value: dueToday, dot: "bg-chart-1" },
    { label: "Next 7 days", value: nextWeek, dot: "bg-muted-foreground/40" },
  ];

  const options = useMemo<ApexOptions>(() => ({
    chart: { type: "bar", animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "var(--font-geist-sans)", background: "transparent" },
    // Past days still unsettled are overdue, today is the accent, the rest is upcoming.
    colors: [({ dataPointIndex }: { dataPointIndex: number }) => {
      if (dataPointIndex < TODAY_INDEX) return ink.outflow;
      if (dataPointIndex === TODAY_INDEX) return ink.line;
      return ink.grid;
    }],
    plotOptions: { bar: { columnWidth: "58%", borderRadius: 3, borderRadiusApplication: "end" } },
    dataLabels: { enabled: false },
    grid: { borderColor: ink.separator, strokeDashArray: 3, padding: { left: 0, right: 0, top: -10 } },
    xaxis: {
      categories: days.map((day) => DAY_LABEL.format(new Date(day.date))),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        rotate: 0,
        hideOverlappingLabels: false,
        style: { colors: days.map((_, index) => (index === TODAY_INDEX ? ink.active : ink.label)), fontSize: "11px" },
      },
      tickAmount: 7,
    },
    yaxis: { tickAmount: 3, labels: { style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => String(Math.round(value)) } },
    tooltip: { y: { formatter: (value) => `${value} items due` } },
    states: { hover: { filter: { type: "lighten" } } },
  }), [days, ink]);

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-medium">Settlement calendar</h2>
        <span className="text-xs text-muted-foreground">Unsettled items by due date, all partners</span>
      </div>
      <div className="grid gap-5 @3xl/stats:grid-cols-[150px_minmax(0,1fr)]">
        <dl className="grid grid-cols-3 gap-4 @3xl/stats:grid-cols-1 @3xl/stats:gap-0">
          {figures.map((figure) => (
            <div key={figure.label} className="@3xl/stats:border-b @3xl/stats:py-3 @3xl/stats:first:pt-0 @3xl/stats:last:border-0">
              <dt className="flex items-center gap-1.5 text-[11px] tracking-wider text-muted-foreground uppercase">
                <span className={`size-1.5 rounded-full ${figure.dot}`} />
                {figure.label}
              </dt>
              <dd className="mt-1.5 text-xl leading-none font-semibold tabular-nums">{figure.value}</dd>
            </div>
          ))}
        </dl>
        <div style={{ height: HEIGHT }} role="img" aria-label="Unsettled items due per day, from a week ago to two weeks ahead">
          <ApexChart type="bar" height={HEIGHT} width="100%" options={options} series={[{ name: "Items due", data: days.map((day) => day.count) }]} />
        </div>
      </div>
    </Card>
  );
}

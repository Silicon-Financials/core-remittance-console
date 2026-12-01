"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { formatGmd, formatShare, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard, ChartLegend } from "./chart-card";
import { monthChartOptions } from "./month-chart-options";

/** What the bureau earned each month, split into transfer fees and the exchange margin. */
export function RevenueChart({ months }: { months: MonthStats[] }) {
  const ink = useChartInk();
  const fees = sumOf(months, (month) => month.feeRevenueGmd);
  const margin = sumOf(months, (month) => month.fxRevenueGmd);

  const options = useMemo<ApexOptions>(() => {
    const base = monthChartOptions({ months, ink, type: "bar", formatValue: formatGmd });
    return {
      ...base,
      // The 2px surface stroke is the gap between stacked segments.
      stroke: { show: true, width: 2, colors: [ink.surface] },
      plotOptions: { bar: { columnWidth: "52%", borderRadius: 4, borderRadiusApplication: "end", borderRadiusWhenStacked: "last" } },
    };
  }, [months, ink]);

  const series = [
    { name: "Exchange margin", data: months.map((month) => month.fxRevenueGmd) },
    { name: "Transfer fees", data: months.map((month) => month.feeRevenueGmd) },
  ];

  return (
    <ChartCard
      title="Revenue"
      insight={
        <>
          The exchange margin earned <span className="font-medium text-foreground">{formatShare(margin, margin + fees)}</span> of revenue.
          {margin > fees && " The rate you quote moves profit more than the fee does."}
          {margin <= fees && " Fees carry most of the profit, so watch them against competitors."}
        </>
      }
      aside={
        <ChartLegend items={[
          { label: "Exchange margin", swatch: "bg-series-1", value: formatGmd(margin) },
          { label: "Transfer fees", swatch: "bg-series-2", value: formatGmd(fees) },
        ]} />
      }
    >
      <div role="img" aria-label="Revenue by month, split into exchange margin and transfer fees" className="h-64">
        <ApexChart type="bar" height="100%" width="100%" options={options} series={series} />
      </div>
    </ChartCard>
  );
}

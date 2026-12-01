"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { formatCount, formatShare, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard, ChartLegend } from "./chart-card";
import { monthChartOptions } from "./month-chart-options";

/** Who sent each month: people sending for the first time, and people coming back. */
export function CustomerChart({ months }: { months: MonthStats[] }) {
  const ink = useChartInk();
  const newCount = sumOf(months, (month) => month.newCustomers);
  const returning = sumOf(months, (month) => month.returningCustomers);

  const options = useMemo<ApexOptions>(() => {
    const base = monthChartOptions({ months, ink, type: "bar", formatValue: formatCount });
    return {
      ...base,
      stroke: { show: true, width: 2, colors: [ink.surface] },
      plotOptions: { bar: { columnWidth: "52%", borderRadius: 4, borderRadiusApplication: "end", borderRadiusWhenStacked: "last" } },
    };
  }, [months, ink]);

  const series = [
    { name: "Coming back", data: months.map((month) => month.returningCustomers) },
    { name: "First transfer", data: months.map((month) => month.newCustomers) },
  ];

  return (
    <ChartCard
      title="Customers"
      insight={<><span className="font-medium text-foreground">{formatShare(returning, returning + newCount)}</span> of senders were customers coming back. Loyal senders are the base the business grows on.</>}
      aside={
        <ChartLegend items={[
          { label: "Coming back", swatch: "bg-series-1", value: formatCount(returning) },
          { label: "First transfer", swatch: "bg-series-2", value: formatCount(newCount) },
        ]} />
      }
    >
      <div role="img" aria-label="Customers who sent each month, new and returning" className="h-56">
        <ApexChart type="bar" height="100%" width="100%" options={options} series={series} />
      </div>
    </ChartCard>
  );
}

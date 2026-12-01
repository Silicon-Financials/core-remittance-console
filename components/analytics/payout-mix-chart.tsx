"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";
import { PAYOUT_SERIES } from "@/features/analytics/analytics.labels";
import { formatShare } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard, ChartLegend } from "./chart-card";
import { monthChartOptions } from "./month-chart-options";

const shareOf = (month: MonthStats, method: (typeof PAYOUT_SERIES)[number]["method"]) =>
  formatShare(month.byPayout[method], month.transfers);

/** How recipients take their money, as a share of each month's transfers. */
export function PayoutMixChart({ months }: { months: MonthStats[] }) {
  const ink = useChartInk();
  const first = months[0];
  const last = months[months.length - 1];

  const options = useMemo<ApexOptions>(() => {
    const base = monthChartOptions({ months, ink, type: "bar", formatValue: (value) => `${Math.round(value)}%` });
    return {
      ...base,
      // Solid stacked bars, not translucent areas: overlapping fills blend into colours that match no method.
      chart: { ...base.chart, stackType: "100%" },
      stroke: { show: true, width: 2, colors: [ink.surface] },
      plotOptions: { bar: { columnWidth: "52%", borderRadius: 4, borderRadiusApplication: "end", borderRadiusWhenStacked: "last" } },
      yaxis: { ...base.yaxis, max: 100, tickAmount: 4, labels: { style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => `${Math.round(value)}%`, offsetX: -8 } },
      // Apex shows raw counts for a 100% stack; the share is what this chart is about.
      tooltip: {
        ...base.tooltip,
        y: {
          formatter: (value, opts) => {
            const month = months[opts?.dataPointIndex ?? -1];
            const series = PAYOUT_SERIES[opts?.seriesIndex ?? -1];
            if (!month || !series) return String(value);
            return shareOf(month, series.method);
          },
        },
      },
    };
  }, [months, ink]);

  const series = PAYOUT_SERIES.map(({ method, label }) => ({ name: label, data: months.map((month) => month.byPayout[method]) }));

  return (
    <ChartCard
      title="How recipients get paid"
      insight={
        <>
          Mobile wallets carry <span className="font-medium text-foreground">{shareOf(last, "MOBILE_WALLET")}</span> of transfers, against {shareOf(first, "MOBILE_WALLET")} at the start of the period.
          {last.byPayout.CASH_PICKUP / last.transfers < first.byPayout.CASH_PICKUP / first.transfers && ` Cash pickup is down to ${shareOf(last, "CASH_PICKUP")}, so branches need less cash on hand.`}
        </>
      }
      aside={<ChartLegend items={PAYOUT_SERIES.map(({ label, swatch, method }) => ({ label, swatch, value: shareOf(last, method) }))} />}
    >
      <div role="img" aria-label="Share of transfers by payout method, month by month" className="h-56">
        <ApexChart type="bar" height="100%" width="100%" options={options} series={series} />
      </div>
    </ChartCard>
  );
}

"use client";

import { useState } from "react";

import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PERIODS } from "@/features/analytics/analytics.labels";
import { monthYearLabel, periodWindows } from "@/features/analytics/analytics.rules";
import { SAMPLE_MONTHS } from "@/features/analytics/analytics.sample";
import type { AnalyticsPeriod } from "@/features/analytics/analytics.types";
import { ConversionFunnel } from "./conversion-funnel";
import { CorridorGrowth } from "./corridor-growth";
import { CustomerChart } from "./customer-chart";
import { HeadlineStats } from "./headline-stats";
import { PayoutMixChart } from "./payout-mix-chart";
import { RevenueChart } from "./revenue-chart";
import { SizeHistogram } from "./size-histogram";

export function AnalyticsView() {
  const [period, setPeriod] = useState<AnalyticsPeriod>("6");
  const { current, previous } = periodWindows(SAMPLE_MONTHS, period);
  const range = `${monthYearLabel(current[0].month)} to ${monthYearLabel(current[current.length - 1].month)}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Analytics" description={`How the business is doing, ${range}, compared with the ${period} months before.`} />
        <Segmented label="Period" value={period} options={PERIODS} onChange={setPeriod} />
      </div>
      <HeadlineStats current={current} previous={previous} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RevenueChart months={current} />
        <CorridorGrowth current={current} previous={previous} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <PayoutMixChart months={current} />
        <ConversionFunnel months={current} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <CustomerChart months={current} />
        <SizeHistogram months={current} />
      </div>
      <p className="text-xs text-muted-foreground">Whole months only. Amounts are in dalasi; fees charged in other currencies are converted at each transfer’s quoted rate.</p>
    </div>
  );
}

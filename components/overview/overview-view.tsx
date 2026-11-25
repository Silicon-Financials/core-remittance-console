"use client";

import { useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import {
  sampleTransferPoints, SAMPLE_CORRIDORS, SAMPLE_EXCEPTIONS, SAMPLE_METRICS, SAMPLE_TRANSFERS,
} from "@/features/overview/overview.sample";
import type { OverviewRange } from "@/features/overview/overview.types";
import { CorridorList } from "./corridor-list";
import { ExceptionList } from "./exception-list";
import { MetricCard } from "./metric-card";
import { RecentTransfers } from "./recent-transfers";
import { Segmented } from "./segmented";
import { TransferChartCard } from "./transfer-chart-card";

const RANGES: { value: OverviewRange; label: string }[] = [
  { value: "24h", label: "24H" },
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
];

export function OverviewView() {
  const [range, setRange] = useState<OverviewRange>("7d");
  const points = useMemo(() => sampleTransferPoints(range), [range]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Overview" description="Transfers, funding and pickups across this bureau." />
        <Segmented label="Chart range" value={range} options={RANGES} onChange={setRange} />
      </div>

      <div className="grid grid-cols-2 gap-4 @3xl/shell:grid-cols-4">
        {SAMPLE_METRICS.map((metric) => <MetricCard key={metric.label} metric={metric} />)}
      </div>

      <div className="grid gap-4 @4xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,310px)]">
        <TransferChartCard points={points} range={range} />
        <CorridorList corridors={SAMPLE_CORRIDORS} />
      </div>

      <div className="grid items-start gap-4 @4xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,310px)]">
        <RecentTransfers transfers={SAMPLE_TRANSFERS} />
        <ExceptionList exceptions={SAMPLE_EXCEPTIONS} />
      </div>
    </div>
  );
}

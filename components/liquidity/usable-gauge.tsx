"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "@/components/charts/apex-chart";

const SIZE = 132;

/** Share of the reported balance that new payouts can still use. */
export function UsableGauge({ percent }: { percent: number }) {
  const ink = useChartInk();
  const options = useMemo<ApexOptions>(() => ({
    chart: { type: "radialBar", sparkline: { enabled: true }, animations: { enabled: false }, fontFamily: "var(--font-geist-sans)" },
    colors: [ink.line],
    plotOptions: {
      radialBar: {
        startAngle: -120,
        endAngle: 120,
        hollow: { size: "64%" },
        track: { background: ink.separator, strokeWidth: "100%" },
        dataLabels: {
          name: { show: true, offsetY: 18, color: ink.label, fontSize: "11px" },
          value: { show: true, offsetY: -12, color: ink.pill, fontSize: "20px", fontWeight: 600, formatter: (value) => `${Math.round(value)}%` },
        },
      },
    },
    stroke: { lineCap: "round" },
    labels: ["Usable now"],
  }), [ink]);

  return (
    <div style={{ width: SIZE, height: SIZE }} className="shrink-0">
      <ApexChart type="radialBar" height={SIZE} width={SIZE} options={options} series={[Math.max(percent, 0)]} />
    </div>
  );
}

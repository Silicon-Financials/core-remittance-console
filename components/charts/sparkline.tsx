"use client";

import { useMemo } from "react";
import type { ApexOptions } from "apexcharts";

import { ApexChart, useChartInk } from "./apex-chart";

interface SparklineProps {
  label: string;
  values: number[];
  type: "bar" | "area";
  height?: number;
}

/** A tiny trend with no axes; the figure beside it carries the number. */
export function Sparkline({ label, values, type, height = 40 }: SparklineProps) {
  const ink = useChartInk();

  const options = useMemo<ApexOptions>(() => {
    const lastIndex = values.length - 1;
    const lowest = Math.min(...values);
    const highest = Math.max(...values);
    return {
      chart: { type, sparkline: { enabled: true }, animations: { enabled: false }, background: "transparent" },
      // Bars: every interval muted except the latest.
      colors: type === "area" ? [ink.line] : [({ dataPointIndex }: { dataPointIndex: number }) => (dataPointIndex === lastIndex ? ink.line : ink.grid)],
      // An area starting at zero would flatten a small change into a line.
      yaxis: type === "area" ? { min: lowest - (highest - lowest) * 0.2 } : { min: 0 },
      plotOptions: { bar: { columnWidth: "62%", borderRadius: 1 } },
      stroke: { curve: "monotoneCubic", width: type === "area" ? 1.75 : 0 },
      fill: type === "area" ? { type: "gradient", gradient: { shadeIntensity: 0, opacityFrom: 0.3, opacityTo: 0, stops: [0, 100] } } : { opacity: 1 },
      tooltip: { enabled: false },
      states: { hover: { filter: { type: "none" } }, active: { filter: { type: "none" } } },
    };
  }, [values, type, ink]);

  return (
    <div role="img" aria-label={label} style={{ height }}>
      <ApexChart type={type} height={height} width="100%" options={options} series={[{ name: label, data: values }]} />
    </div>
  );
}

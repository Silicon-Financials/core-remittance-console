import type { ApexOptions } from "apexcharts";

import type { ChartInk } from "@/components/charts/apex-chart";
import { monthLabel, monthYearLabel } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";

const COMPACT = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
const formatAxis = (value: number) => COMPACT.format(value);

interface MonthOptionsInput {
  months: MonthStats[];
  ink: ChartInk;
  type: "bar" | "area";
  /** How a value reads on the axis and in the tooltip. */
  formatValue: (value: number) => string;
}

/**
 * What every month-by-month chart on this page shares: recessive grid and axes, one y-axis,
 * a shared tooltip, and no Apex legend (each card draws its own beside the title).
 */
export const monthChartOptions = ({ months, ink, type, formatValue }: MonthOptionsInput): ApexOptions => ({
  chart: {
    type,
    stacked: true,
    animations: { enabled: false },
    toolbar: { show: false },
    zoom: { enabled: false },
    fontFamily: "var(--font-geist-sans)",
    background: "transparent",
  },
  colors: [...ink.series],
  dataLabels: { enabled: false },
  legend: { show: false },
  grid: { borderColor: ink.grid, strokeDashArray: 3, padding: { top: -12, left: 4, right: 4, bottom: 0 } },
  states: { hover: { filter: { type: "none" } }, active: { filter: { type: "none" } } },
  tooltip: {
    shared: true,
    intersect: false,
    theme: ink.surface === "#ffffff" ? "light" : "dark",
    // The axis shows "Jun"; the tooltip names the year too, since a 12-month view spans two.
    x: {
      formatter: (value, opts) => {
        const month = months[opts?.dataPointIndex ?? -1];
        if (!month) return String(value);
        return monthYearLabel(month.month);
      },
    },
    // Apex passes null for a series with no point in that month.
    y: { formatter: (value) => formatValue(value ?? 0) },
  },
  xaxis: {
    categories: months.map((month) => monthLabel(month.month)),
    axisBorder: { show: false },
    axisTicks: { show: false },
    tooltip: { enabled: false },
    labels: { style: { colors: ink.label, fontSize: "11px" }, rotate: 0, hideOverlappingLabels: true },
  },
  yaxis: {
    tickAmount: 4,
    // The axis stays bare ("300k"); the unit lives in the legend and tooltip, not on every tick.
    labels: { style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => formatAxis(value), offsetX: -8 },
  },
});

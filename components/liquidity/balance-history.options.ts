import type { ApexOptions } from "apexcharts";

import type { ChartInk } from "@/components/charts/apex-chart";

const COMPACT = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });
// Day and time: readings can span hours or weeks, depending on how often the partner was synced.
const WHEN = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export const balanceHistoryOptions = (ink: ChartInk, bufferMajor: number): ApexOptions => ({
  chart: {
    type: "area", animations: { enabled: false }, toolbar: { show: false }, zoom: { enabled: false },
    fontFamily: "var(--font-geist-sans)", background: "transparent",
  },
  colors: [ink.line, ink.label],
  stroke: { curve: "stepline", width: [2, 1.5], dashArray: [0, 4] },
  fill: { type: ["gradient", "solid"], opacity: [1, 0], gradient: { shadeIntensity: 0, opacityFrom: 0.28, opacityTo: 0.02, stops: [0, 100] } },
  dataLabels: { enabled: false },
  legend: { show: false },
  markers: { size: 0, hover: { size: 4 } },
  grid: { borderColor: ink.grid, strokeDashArray: 3, padding: { left: 4, right: 8 } },
  // The buffer is the floor payouts never spend into.
  annotations: {
    yaxis: [{
      y: bufferMajor, borderColor: ink.warn, strokeDashArray: 4,
      label: { text: "Buffer", position: "left", textAnchor: "start", offsetX: 6, borderWidth: 0, style: { background: "transparent", color: ink.warn, fontSize: "11px" } },
    }],
  },
  xaxis: {
    type: "datetime",
    axisBorder: { show: false },
    axisTicks: { show: false },
    tooltip: { enabled: false },
    labels: { datetimeUTC: true, style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => WHEN.format(new Date(Number(value))) },
  },
  yaxis: {
    min: 0,
    tickAmount: 4,
    labels: { style: { colors: ink.label, fontSize: "11px" }, formatter: (value) => COMPACT.format(value) },
  },
  tooltip: { shared: true, x: { formatter: (value) => WHEN.format(new Date(value)) }, y: { formatter: (value) => (value ?? 0).toLocaleString("en-GB") } },
});

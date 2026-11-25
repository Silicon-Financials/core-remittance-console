import type { ApexOptions } from "apexcharts";

import { SEPARATORS_BEHIND, type ChartInk } from "@/components/charts/apex-chart";
import type { OverviewRange, TransferPoint } from "@/features/overview/overview.types";
import { groupStarts, isLastGroup, tickLabel } from "./chart-axis";

const AXIS_WIDTH = 52;
const COMPACT = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

interface VolumeOptionsInput {
  points: TransferPoint[];
  range: OverviewRange;
  ink: ChartInk;
  isNarrow: boolean;
  onHover: (index: number | null) => void;
}

export const volumeOptions = ({ points, range, ink, isNarrow, onHover }: VolumeOptionsInput): ApexOptions => {
  const last = points[points.length - 1];
  const largest = Math.max(...points.flatMap((point) => [point.volume, point.previousVolume]));

  const magnitude = 10 ** Math.floor(Math.log10(largest));
  let step = magnitude / 2;
  if (largest / magnitude > 2) step = magnitude;
  if (largest / magnitude > 4) step = magnitude * 2;
  // Numeric axis: Apex cannot place annotations on a category axis for area charts.
  const positionOf = (at: string) => points.findIndex((point) => point.at === at);

  return {
    chart: {
      type: "area",
      animations: { enabled: false },
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "var(--font-geist-sans)",
      background: "transparent",
      events: {
        ...SEPARATORS_BEHIND,
        mouseMove: (_event, _chart, config) => {
          const index = config?.dataPointIndex ?? -1;
          onHover(index >= 0 ? index : null);
        },
        mouseLeave: () => onHover(null),
      },
    },
    colors: [ink.line, ink.label],
    stroke: { curve: "monotoneCubic", width: [2, 1.5], dashArray: [0, 4] },
    fill: {
      type: ["gradient", "solid"],
      opacity: [1, 0],
      gradient: { type: "vertical", shadeIntensity: 0, inverseColors: false, opacityFrom: 0.42, opacityTo: 0.02, stops: [0, 100] },
    },
    markers: { size: 0, strokeWidth: 2, strokeColors: ink.surface, hover: { size: 5 } },
    dataLabels: { enabled: false },
    legend: { show: false },
    tooltip: { enabled: true, shared: true, intersect: false },
    grid: { borderColor: ink.grid, strokeDashArray: 3, padding: { top: -8, left: 4, right: 14, bottom: 0 } },
    annotations: {
      xaxis: groupStarts(points, range).map((at) => ({ x: positionOf(at), borderColor: ink.separator, strokeDashArray: 0 })),
      yaxis: [{
        y: last.volume, borderColor: ink.label, strokeDashArray: 4,
        label: {
          text: COMPACT.format(last.volume), position: "right", textAnchor: "start", offsetX: 18, offsetY: 7, borderWidth: 0, borderRadius: 4,
          style: { background: ink.pill, color: ink.pillText, fontSize: "11px", fontWeight: 600, padding: { left: 8, right: 8, top: 3, bottom: 4 } },
        },
      }],
      points: [{ x: points.length - 1, y: last.volume, marker: { size: 4, fillColor: ink.line, strokeColor: ink.surface, strokeWidth: 2 } }],
    },
    xaxis: {
      type: "numeric",
      min: 0,
      max: points.length - 1,
      tickAmount: points.length - 1,
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
      crosshairs: { show: true, width: 1, stroke: { color: ink.active, width: 1, dashArray: 0 } },
      labels: {
        rotate: 0,
        hideOverlappingLabels: false,
        formatter: (value) => {
          const index = Math.round(Number(value));
          return points[index] ? tickLabel(points, range, index, isNarrow) : "";
        },
        style: {
          fontSize: "11px",
          colors: points.map((_, index) => (isLastGroup(points, range, index) ? ink.active : ink.label)),
        },
      },
    },
    yaxis: {
      opposite: true,
      min: 0,
      max: step * Math.ceil(largest / step),
      stepSize: step,
      tooltip: { enabled: false },
      labels: {
        minWidth: AXIS_WIDTH, maxWidth: AXIS_WIDTH,
        style: { colors: ink.label, fontSize: "11px" },
        // The value pill replaces whichever tick it would cover.
        formatter: (value) => (Math.abs(value - last.volume) < largest * 0.09 ? "" : COMPACT.format(value)),
      },
    },
  };
};

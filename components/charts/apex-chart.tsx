"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

import { Skeleton } from "@/components/ui/skeleton";

// ApexCharts touches window at import time.
export const ApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-lg" />,
});

// Apex writes SVG attributes, where var() and oklch never resolve. Flow and grid colours are sampled from the chart references.
const INK = {
  dark: {
    line: "#6b7bff", warn: "#f5b544", inflow: "#31cb7e", outflow: "#ec4f4d", grid: "#34343a", separator: "#242428", label: "#9c9ca1",
    active: "#8e9aff", pill: "#ffffff", pillText: "#0f1112", band: "#2d2d31", surface: "#18181c",
    series: ["#6b7bff", "#00a888", "#d28e05"],
  },
  light: {
    line: "#5466f6", warn: "#d98e04", inflow: "#31cb7e", outflow: "#ec4f4d", grid: "#dddee1", separator: "#ecedef", label: "#62656a",
    active: "#4354d8", pill: "#0f1112", pillText: "#ffffff", band: "#eef0f4", surface: "#ffffff",
    // Same order as --series-1..3 in globals.css.
    series: ["#5466f6", "#00b894", "#f2a600"],
  },
} as const;

export type ChartInk = (typeof INK)["light" | "dark"];

// For Apex options only: the server cannot know the theme, so rendered markup must use CSS classes instead.
export function useChartInk(): ChartInk {
  const { resolvedTheme } = useTheme();
  return resolvedTheme === "dark" ? INK.dark : INK.light;
}

// Apex paints annotations over the marks and has no option to put them behind.
const moveSeparatorsBehind = (chart: object) => {
  // `el` exists at runtime but is missing from Apex's own types.
  if (!("el" in chart) || !(chart.el instanceof HTMLElement)) return;

  const separators = chart.el.querySelector(".apexcharts-xaxis-annotations");
  const series = chart.el.querySelector(".apexcharts-plot-series");
  if (separators && series) series.before(separators);
};

export const SEPARATORS_BEHIND = { mounted: moveSeparatorsBehind, updated: moveSeparatorsBehind };

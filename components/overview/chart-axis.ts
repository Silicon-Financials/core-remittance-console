import type { TransferPoint, OverviewRange } from "@/features/overview/overview.types";

const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const HOUR_FORMAT = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

/** How many intervals share one axis label. */
const GROUP: Record<OverviewRange, number> = { "24h": 4, "7d": 6, "30d": 5 };

export const tickLabel = (points: TransferPoint[], range: OverviewRange, index: number, isNarrow: boolean): string => {
  const size = GROUP[range];
  if (index % size !== Math.floor(size / 2)) return "";

  // Counted from the end, so the latest label always survives.
  const groupsFromEnd = Math.floor((points.length - 1 - index) / size);
  if (isNarrow && groupsFromEnd % 2 === 1) return "";

  const date = new Date(points[index].at);
  return range === "24h" ? HOUR_FORMAT.format(date) : DAY_FORMAT.format(date);
};

export const groupStarts = (points: TransferPoint[], range: OverviewRange): string[] =>
  points.filter((_, index) => index > 0 && index % GROUP[range] === 0).map((point) => point.at);

export const isLastGroup = (points: TransferPoint[], range: OverviewRange, index: number): boolean =>
  index >= points.length - GROUP[range];

export const pointTitle = (point: TransferPoint, range: OverviewRange): string => {
  const date = new Date(point.at);
  if (range === "30d") return DAY_FORMAT.format(date);
  return `${DAY_FORMAT.format(date)}, ${HOUR_FORMAT.format(date)}`;
};

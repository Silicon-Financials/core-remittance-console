import type { BranchStatus } from "./branch.types";

export const BRANCH_STATUS: Record<BranchStatus, { label: string; dot: string }> = {
  ENABLED: { label: "Active", dot: "bg-emerald-500" },
  DISABLED: { label: "Paused", dot: "bg-muted-foreground/50" },
};

/** One colour per branch in the share chart, in the table's order. */
export const BRANCH_COLORS = ["bg-chart-1", "bg-emerald-500", "bg-amber-500", "bg-rose-500", "bg-sky-500", "bg-violet-500"];

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

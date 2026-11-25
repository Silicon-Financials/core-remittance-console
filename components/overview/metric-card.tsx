import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { OverviewMetric } from "@/features/overview/overview.types";

export function MetricCard({ metric }: { metric: OverviewMetric }) {
  const TrendIcon = metric.direction === "up" ? TrendingUpIcon : TrendingDownIcon;
  const tone = metric.isGood ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400";

  return (
    <Card className="gap-0 px-4 pt-4 pb-6 sm:px-5">
      <p className="text-xs text-muted-foreground">{metric.label}</p>
      <p className="mt-2 text-2xl leading-none font-semibold tracking-tight tabular-nums">{metric.value}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
        <span className={`flex items-center gap-1.5 tabular-nums ${tone}`}>
          <TrendIcon className="size-3.5" />
          {metric.change}
        </span>
        {metric.detail}
      </p>
    </Card>
  );
}

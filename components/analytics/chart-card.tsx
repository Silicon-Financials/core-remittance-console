import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

interface ChartCardProps {
  title: string;
  /** The one thing to take away, in a sentence; it is what makes the chart worth reading. */
  insight: ReactNode;
  /** Legend or totals, top right. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function ChartCard({ title, insight, aside, className = "", children }: ChartCardProps) {
  return (
    <Card className={`gap-0 px-5 py-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h2 className="text-sm font-medium">{title}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">{insight}</p>
        </div>
        {aside}
      </div>
      <div className="mt-4 min-w-0 flex-1">{children}</div>
    </Card>
  );
}

interface LegendItem {
  label: string;
  swatch: string;
  value?: string;
}

/** Always shown for two or more series, so colour is never the only way to tell them apart. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className={`size-2.5 rounded-[3px] ${item.swatch}`} />
          {item.label}
          {item.value && <span className="font-medium text-foreground tabular-nums">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

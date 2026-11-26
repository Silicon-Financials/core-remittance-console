import type { ReactNode } from "react";

const TONE = { good: "text-emerald-700 dark:text-emerald-400", bad: "text-red-600 dark:text-red-400" };

interface StatColumnProps {
  label: string;
  value: string;
  change?: string;
  changeTone?: keyof typeof TONE;
  children: ReactNode;
}

/** One column of a stats card; the card must be an `@container/stats`. */
export function StatColumn({ label, value, change, changeTone = "good", children }: StatColumnProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 py-1 not-first:border-t @2xl/stats:not-first:border-t-0 @2xl/stats:not-first:border-s @2xl/stats:not-first:ps-5 max-@2xl/stats:not-first:pt-4">
      <div>
        <p className="text-[11px] tracking-wider text-muted-foreground uppercase">{label}</p>
        <p className="mt-1.5 flex items-baseline gap-2 text-xl leading-none font-semibold tabular-nums">
          {value}
          {change && <span className={`text-xs font-medium ${TONE[changeTone]}`}>{change}</span>}
        </p>
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

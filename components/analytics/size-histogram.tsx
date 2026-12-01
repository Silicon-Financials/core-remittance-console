import { SIZE_BANDS } from "@/features/analytics/analytics.labels";
import { formatCount, formatShare, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard } from "./chart-card";

/** How big transfers are, in dalasi paid out; the busiest band is where the fee matters most. */
export function SizeHistogram({ months }: { months: MonthStats[] }) {
  const counts = SIZE_BANDS.map(({ band }) => sumOf(months, (month) => month.bySize[band]));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const largest = Math.max(1, ...counts);
  const busiest = counts.indexOf(largest);
  const overTwentyFive = counts[4] + counts[5];

  return (
    <ChartCard
      title="Transfer sizes"
      insight={
        <>
          Most transfers pay out <span className="font-medium text-foreground">{SIZE_BANDS[busiest].label} GMD</span>. Only {formatShare(overTwentyFive, total)} are over 25k, so the fixed fee weighs most on everyday sends.
        </>
      }
    >
      <div role="img" aria-label="Number of transfers by amount paid out" className="flex h-56 items-end gap-2">
        {SIZE_BANDS.map(({ band, label }, index) => {
          const isBusiest = index === busiest;
          return (
            // Each column is a hover target taller than its bar, with its figure in a tooltip.
            <div key={band} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end gap-2">
              <span className="pointer-events-none absolute inset-x-0 -top-1 z-10 mx-auto w-max rounded-md bg-popover px-2 py-1 text-[11px] text-popover-foreground opacity-0 shadow-md ring-1 ring-foreground/10 transition-opacity group-hover:opacity-100">
                {formatCount(counts[index])} transfers · {formatShare(counts[index], total)}
              </span>
              <span className="text-center text-[11px] text-muted-foreground tabular-nums">{formatShare(counts[index], total)}</span>
              <span
                className={`rounded-t-[4px] transition-opacity group-hover:opacity-80 ${isBusiest ? "bg-series-1" : "bg-series-1/35"}`}
                style={{ height: `${(counts[index] / largest) * 78}%` }}
              />
              <span className="truncate border-t pt-1.5 text-center text-[11px] text-muted-foreground">{label}</span>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}

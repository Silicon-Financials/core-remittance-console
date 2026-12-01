import { CountryFlag } from "@/components/corridor/country-flag";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { formatChange, formatGmd, formatShare, percentChange, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard } from "./chart-card";

interface CorridorGrowthProps {
  current: MonthStats[];
  previous: MonthStats[];
}

/** Each origin country's share of money paid out, and how fast it grew against the period before. */
export function CorridorGrowth({ current, previous }: CorridorGrowthProps) {
  const total = sumOf(current, (month) => month.paidOutGmd);
  const origins = Object.keys(current[current.length - 1].byOrigin);
  const rows = origins
    .map((origin) => {
      const now = sumOf(current, (month) => month.byOrigin[origin] ?? 0);
      const before = sumOf(previous, (month) => month.byOrigin[origin] ?? 0);
      return { origin, now, change: percentChange(now, before) };
    })
    .filter((row) => row.now > 0)
    .sort((a, b) => b.now - a.now);
  const largest = rows[0]?.now ?? 1;
  const growing = rows.filter((row) => row.change !== null).sort((a, b) => (b.change ?? 0) - (a.change ?? 0));
  const fastest = growing[0];
  const nameOf = (origin: string) => COUNTRY_NAME[origin] ?? origin;

  return (
    <ChartCard
      title="Where the money comes from"
      insight={fastest && <><span className="font-medium text-foreground">{nameOf(fastest.origin)}</span> grew fastest, {formatChange(fastest.change)} on the period before.</>}
    >
      <ul className="flex flex-col gap-3.5" aria-label="Money paid out by origin country">
        {rows.map((row) => {
          const isDown = row.change !== null && row.change < 0;
          return (
            <li key={row.origin} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1.5">
              <span className="flex min-w-0 items-center gap-2 text-[13px]">
                <CountryFlag country={row.origin} className="size-4" />
                <span className="truncate font-medium">{nameOf(row.origin)}</span>
                <span className="text-muted-foreground tabular-nums">{formatShare(row.now, total)}</span>
              </span>
              <span className="flex items-baseline gap-2 text-[13px] tabular-nums">
                {formatGmd(row.now)}
                {/* Arrow and sign carry the direction, so colour is never the only cue. */}
                {row.change === null && <span className="w-14 text-end text-xs font-medium text-muted-foreground">New</span>}
                {row.change !== null && (
                  <span className={`w-14 text-end text-xs font-medium ${isDown ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
                    {isDown ? "▼" : "▲"} {formatChange(row.change)}
                  </span>
                )}
              </span>
              {/* Bars are scaled to the largest corridor so the leader reads as a full bar. */}
              <span className="col-span-2 h-2 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-series-1" style={{ width: `${(row.now / largest) * 100}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 flex items-baseline justify-between border-t pt-3 text-[13px]">
        <span className="text-muted-foreground">Total paid out</span>
        <span className="font-medium tabular-nums">{formatGmd(total)}</span>
      </p>
    </ChartCard>
  );
}

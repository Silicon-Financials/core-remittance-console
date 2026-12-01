import { formatCount, formatShare, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";
import { ChartCard } from "./chart-card";

const STEPS = [
  { key: "quotes", label: "Asked for a price" },
  { key: "created", label: "Started a transfer" },
  { key: "funded", label: "Paid you" },
  { key: "paid", label: "Recipient paid" },
] as const;

/** From the first quote to money in the recipient's hands: how many people make it through each step. */
export function ConversionFunnel({ months }: { months: MonthStats[] }) {
  const counts = STEPS.map((step) => sumOf(months, (month) => month.funnel[step.key]));
  const quotes = counts[0];

  // The step that loses the most people is where attention pays off first.
  let worstIndex = 1;
  for (let index = 1; index < counts.length; index++) {
    if (counts[index] / counts[index - 1] < counts[worstIndex] / counts[worstIndex - 1]) worstIndex = index;
  }
  const oneIn = Math.round(quotes / counts[counts.length - 1]);

  return (
    <ChartCard
      title="From price to payout"
      insight={
        <>
          About <span className="font-medium text-foreground">1 in {oneIn}</span> price checks ends in a paid transfer. Most people drop out before “{STEPS[worstIndex].label.toLowerCase()}”, which usually means the rate or fee didn’t win them.
        </>
      }
    >
      <ol className="flex flex-col gap-1">
        {STEPS.map((step, index) => {
          const kept = index === 0 ? null : formatShare(counts[index], counts[index - 1]);
          const isWorst = index === worstIndex;
          return (
            <li key={step.key}>
              {kept && (
                <p className={`py-1.5 text-[11px] tabular-nums ${isWorst ? "font-medium text-warning-foreground" : "text-muted-foreground"}`}>
                  ↓ {kept} continue
                </p>
              )}
              {/* Labels sit above the bar, never on the fill, so they keep text contrast in both themes. */}
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="font-medium">{step.label}</span>
                <span className="tabular-nums">{formatCount(counts[index])}</span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-series-1" style={{ width: `${(counts[index] / quotes) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ol>
    </ChartCard>
  );
}

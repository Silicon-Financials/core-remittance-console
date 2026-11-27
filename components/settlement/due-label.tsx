import { daysUntil } from "@/features/settlement/settlement.rules";
import { SAMPLE_SETTLEMENT_NOW } from "@/features/settlement/settlement.sample";
import { formatDay } from "@/lib/date";

/** The due date, with how far off it is; overdue reads in red. */
export function DueLabel({ dueOn, isSettled }: { dueOn: string; isSettled: boolean }) {
  const days = daysUntil(dueOn, SAMPLE_SETTLEMENT_NOW);
  let detail = `in ${days} days`;
  if (days === 1) detail = "tomorrow";
  if (days === 0) detail = "today";
  if (days < 0) detail = `${-days}d overdue`;

  return (
    <span className="leading-tight tabular-nums">
      <span className="block">{formatDay(dueOn)}</span>
      {!isSettled && <span className={`mt-0.5 block text-xs ${days < 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>{detail}</span>}
    </span>
  );
}

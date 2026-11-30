import { Card } from "@/components/ui/card";
import { ACTIVITY } from "@/features/staff/staff.labels";
import { activityTotal } from "@/features/staff/staff.rules";
import type { ActivityKind, StaffActivity, StaffMember } from "@/features/staff/staff.types";

const KINDS = Object.keys(ACTIVITY) as ActivityKind[];
const SHOWN = 6;

interface WorkDoneProps {
  activity: StaffActivity[];
  staff: StaffMember[];
}

/** The busiest people this week, each bar split by the kind of work they did. */
export function WorkDone({ activity, staff }: WorkDoneProps) {
  const ranked = [...activity].sort((a, b) => activityTotal(b) - activityTotal(a)).slice(0, SHOWN);
  const max = Math.max(1, ...ranked.map(activityTotal));
  const nameOf = (memberId: string) => staff.find((member) => member.id === memberId)?.user.name ?? "Former staff";

  return (
    <Card className="gap-0 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Work done</h2>
        <p className="text-xs text-muted-foreground">This week, busiest first</p>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {KINDS.map((kind) => (
          <li key={kind} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`size-2 rounded-[2px] ${ACTIVITY[kind].color}`} />{ACTIVITY[kind].label}
          </li>
        ))}
      </ul>

      <ul className="mt-4 flex flex-col gap-2.5">
        {ranked.map((row) => {
          const total = activityTotal(row);
          return (
            <li key={row.memberId} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3">
              <span className="truncate text-[13px]">{nameOf(row.memberId)}</span>
              {/* The track is the busiest person's total, so bar lengths compare across people. */}
              <span className="flex h-3 overflow-hidden rounded-full bg-muted">
                {KINDS.filter((kind) => row.counts[kind] > 0).map((kind) => (
                  <span
                    key={kind}
                    title={`${ACTIVITY[kind].label}: ${row.counts[kind]}`}
                    className={`h-full ${ACTIVITY[kind].color}`}
                    style={{ width: `${(row.counts[kind] / max) * 100}%` }}
                  />
                ))}
              </span>
              <span className="text-end text-[13px] font-medium tabular-nums">{total}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

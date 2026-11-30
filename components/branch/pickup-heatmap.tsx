import { Card } from "@/components/ui/card";
import { WEEKDAYS } from "@/features/branch/branch.labels";
import type { PickupHourCell } from "@/features/branch/branch.types";

// Five steps from quiet to busiest, all in the primary colour so only intensity varies.
const LEVELS = ["bg-muted", "bg-chart-1/20", "bg-chart-1/40", "bg-chart-1/65", "bg-chart-1"];
const FULL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

interface PickupHeatmapProps {
  cells: PickupHourCell[];
  hours: number[];
}

/** When customers come in to collect: one square per weekday and opening hour, darker when busier. */
export function PickupHeatmap({ cells, hours }: PickupHeatmapProps) {
  const max = Math.max(1, ...cells.map((cell) => cell.count));
  const busiest = cells.find((cell) => cell.count === max);
  const levelOf = (count: number) => LEVELS[Math.ceil((count / max) * (LEVELS.length - 1))];

  return (
    <Card className="gap-0 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Busiest hours</h2>
        <p className="text-xs text-muted-foreground">All branches, last 4 weeks</p>
      </div>
      {busiest && (
        <p className="mt-1 text-2xl font-medium">
          {FULL_DAYS[busiest.day]} <span className="text-sm font-normal text-muted-foreground">{clock(busiest.hour)}–{clock(busiest.hour + 1)} is the peak</span>
        </p>
      )}

      <div role="img" aria-label="Pickups by weekday and hour" className="mt-4 grid grid-cols-[2rem_repeat(12,minmax(0,1fr))] gap-[3px]">
        <span />
        {hours.map((hour, index) => (
          <span key={hour} className="text-center text-[10px] text-muted-foreground tabular-nums">{index % 2 === 0 ? hour : ""}</span>
        ))}
        {WEEKDAYS.map((weekday, day) => (
          <div key={weekday} className="contents">
            <span className="self-center text-[11px] text-muted-foreground">{weekday}</span>
            {hours.map((hour) => {
              const count = cells.find((cell) => cell.day === day && cell.hour === hour)?.count ?? 0;
              return <span key={hour} title={`${weekday} ${clock(hour)}: ${count} pickups`} className={`h-4 rounded-[3px] ${levelOf(count)}`} />;
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground">
        Quieter
        {LEVELS.map((level) => <span key={level} className={`size-2.5 rounded-[2px] ${level}`} />)}
        Busier
      </div>
    </Card>
  );
}

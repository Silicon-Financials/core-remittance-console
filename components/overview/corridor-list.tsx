import { Card } from "@/components/ui/card";
import type { CorridorSummary } from "@/features/overview/overview.types";

export function CorridorList({ corridors }: { corridors: CorridorSummary[] }) {
  return (
    <Card className="gap-3 px-5 py-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">Top corridors</h2>
        <span className="text-xs text-muted-foreground">Transfers, 7 days</span>
      </div>
      <ul className="flex flex-1 flex-col justify-between gap-2">
        {corridors.map((corridor) => (
          <li key={corridor.country} className="flex items-center gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold">{corridor.code}</span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[13px]">{corridor.name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{corridor.country}</p>
            </div>
            <div className="ms-auto text-right leading-tight tabular-nums">
              <p className="text-[13px]">{corridor.transfers}</p>
              <p className={`text-[11px] ${corridor.changePercent >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
                {corridor.changePercent >= 0 ? "+" : ""}{corridor.changePercent}%
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

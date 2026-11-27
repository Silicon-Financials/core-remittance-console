import { PanelEmpty } from "@/components/panel-empty";
import type { SkippedObligation } from "@/features/settlement/settlement.types";
import { formatDay, formatTime } from "@/lib/date";

export function SkippedList({ items }: { items: SkippedObligation[] }) {
  if (items.length === 0) return <PanelEmpty title="Nothing untracked" detail="Every partner result recorded what it owes." />;

  return (
    <div className="px-5 py-4">
      <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
        These transfers completed while their partner had no settlement cycle, so nothing records what is owed. Set the cycle in Partner Connections and settle them by hand.
      </p>
      <ul className="mt-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 border-b py-3 text-[13px] last:border-0">
            <span className="font-mono">{item.transferReference}</span>
            <span className="text-muted-foreground">{item.connection.label}</span>
            <span className="ms-auto text-xs text-muted-foreground tabular-nums">{formatDay(item.occurredAt)}, {formatTime(item.occurredAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

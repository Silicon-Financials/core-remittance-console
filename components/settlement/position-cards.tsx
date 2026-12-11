import { SIDE } from "@/features/settlement/settlement.labels";
import type { SettlementPosition } from "@/features/settlement/settlement.types";
import { formatMinor } from "@/lib/money";

export const positionKey = (position: SettlementPosition) => `${position.connection.id}-${position.side}-${position.currency}`;

const AGING = [
  { key: "overdue", label: "Overdue", fill: "bg-red-400" },
  { key: "week", label: "Due this week", fill: "bg-amber-400" },
  { key: "later", label: "Later", fill: "bg-muted-foreground/30" },
] as const;

interface PositionCardsProps {
  positions: SettlementPosition[];
  selectedKey: string | null;
  onSelect: (key: string | null) => void;
}

export function PositionCards({ positions, selectedKey, onSelect }: PositionCardsProps) {
  return (
    <div className="grid gap-4 @3xl/shell:grid-cols-3">
      {positions.map((position) => {
        const key = positionKey(position);
        const isSelected = key === selectedKey;
        const { currency } = position;
        let cycle = "No settlement cycle";
        if (position.cycleDays === 0) cycle = "Settles the same day";
        if (position.cycleDays === 1) cycle = "Settles every day";
        if (position.cycleDays !== null && position.cycleDays > 1) cycle = `Settles every ${position.cycleDays} days`;
        const sizes = {
          overdue: Number(position.overdueMinor),
          week: Number(position.dueThisWeekMinor),
          later: Number(position.outstandingMinor) - Number(position.overdueMinor) - Number(position.dueThisWeekMinor),
        };
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected ? null : key)}
            className="flex flex-col gap-4 rounded-xl bg-card px-5 py-5 text-start ring-1 ring-foreground/10 outline-none hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="leading-tight">
                <span className="block text-[13px] font-medium">{position.connection.label}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{cycle}</span>
              </span>
              <span className="flex items-center gap-1.5 rounded-full border px-2 text-[11px] leading-5">
                <span className={`size-1.5 rounded-full ${SIDE[position.side].tone}`} />
                {SIDE[position.side].label}
              </span>
            </span>
            <span>
              <span className="block text-[11px] tracking-wider text-muted-foreground uppercase">Outstanding</span>
              <span className="mt-1.5 block text-2xl leading-none font-semibold tracking-tight tabular-nums">
                {formatMinor(position.outstandingMinor, currency)} <span className="text-sm font-normal text-muted-foreground">{currency}</span>
              </span>
            </span>
            <span className="flex h-1.5 w-full gap-0.5" aria-hidden>
              {AGING.map((part) => <span key={part.key} className={`rounded-full ${part.fill}`} style={{ flexGrow: Math.max(sizes[part.key], 0) }} />)}
            </span>
            <span className="grid grid-cols-3 gap-2 text-xs">
              {AGING.map((part) => (
                <span key={part.key}>
                  <span className="flex items-center gap-1.5 text-muted-foreground"><span className={`size-1.5 rounded-full ${part.fill}`} />{part.label}</span>
                  <span className="mt-0.5 block tabular-nums">{formatMinor(String(Math.max(sizes[part.key], 0)), currency)}</span>
                </span>
              ))}
            </span>
            {position.unallocatedMinor !== "0" && (
              <span className="rounded-lg bg-warning px-2.5 py-1.5 text-xs text-warning-foreground">
                {formatMinor(position.unallocatedMinor, currency)} {currency} received but not matched to any transfer
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

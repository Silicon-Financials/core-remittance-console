import type { MockPaymentResult } from "@/features/settlement/settlement.types";
import { formatMinor } from "@/lib/money";

/** What the server applied, which can differ from the preview if items changed in between. */
export function PaymentResult({ result }: { result: MockPaymentResult }) {
  const money = (minor: string) => formatMinor(minor, result.currency);

  return (
    <div className="rounded-xl bg-muted/50 text-[13px]">
      <p className="px-4 pt-3 pb-2 text-xs text-muted-foreground">
        Recorded {money(result.amountMinor)} {result.currency}. It settled
      </p>
      {result.allocations.length === 0 && <p className="px-4 pb-3">No item: none was due.</p>}
      <ul className="no-scrollbar sm:max-h-64 sm:overflow-y-auto">
        {result.allocations.map((allocation) => (
          <li key={allocation.obligationId} className="flex items-center gap-3 border-t border-border/60 px-4 py-2">
            <span className="min-w-0 flex-1 font-mono text-xs">{allocation.transferReference}</span>
            {allocation.leftMinor === "0" && <span className="rounded-full bg-success px-2 py-0.5 text-[11px] font-medium text-success-foreground">Cleared</span>}
            {allocation.leftMinor !== "0" && <span className="text-xs text-muted-foreground tabular-nums">{money(allocation.leftMinor)} left</span>}
            <span className="w-20 text-right tabular-nums">{money(allocation.amountMinor)}</span>
          </li>
        ))}
      </ul>
      {result.unallocatedMinor !== "0" && (
        <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-border/60 bg-warning/60 px-4 py-2.5 text-warning-foreground">
          <span className="text-xs">Unmatched: recorded, but explains no item until a statement does.</span>
          <span className="font-medium tabular-nums">{money(result.unallocatedMinor)}</span>
        </div>
      )}
    </div>
  );
}

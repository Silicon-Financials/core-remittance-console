import type { AllocationLine, AllocationPreview as Preview } from "@/features/settlement/settlement.types";
import { formatMinor } from "@/lib/money";
import type { ApplyMode } from "./use-record-payment";

const OUTCOME: Record<AllocationLine["outcome"], { label: string; tone: string }> = {
  CLEARED: { label: "Cleared", tone: "bg-success text-success-foreground" },
  PARTIAL: { label: "Part-paid", tone: "bg-warning text-warning-foreground" },
  NOT_REACHED: { label: "Not reached", tone: "bg-neutral text-neutral-foreground" },
};

interface AllocationPreviewProps {
  preview: Preview;
  mode: ApplyMode;
  currency: string;
}

/** An estimate of what the payment will settle; the server decides when it is recorded. */
export function AllocationPreview({ preview, mode, currency }: AllocationPreviewProps) {
  // Oldest-due can queue up to 100 items; only the ones the money reaches are worth listing.
  let lines = preview.lines;
  if (mode === "OLDEST_DUE") lines = preview.lines.filter((line) => line.outcome !== "NOT_REACHED");
  const untouched = preview.lines.length - lines.length;
  const money = (minor: bigint) => formatMinor(minor.toString(), currency);

  return (
    <div className="rounded-xl bg-muted/50 text-[13px]">
      <p className="px-4 pt-3 pb-2 text-xs text-muted-foreground">Estimate: the server applies it when you record</p>
      {lines.length === 0 && <p className="px-4 pb-3">No item is due yet, so none of it is applied.</p>}
      {/* Same fade as RecordDialog: the padding sits under the mask, so the last row stays crisp. */}
      <ul className="no-scrollbar sm:max-h-52 sm:overflow-y-auto sm:mask-b-from-[calc(100%-1.5rem)] sm:pb-4">
        {lines.map((line) => (
          <li key={line.obligation.id} className="flex items-center gap-3 border-t border-border/60 px-4 py-2">
            <span className="min-w-0 flex-1 font-mono text-xs">{line.obligation.transfer.reference}</span>
            {line.outcome === "PARTIAL" && <span className="text-xs text-muted-foreground tabular-nums">{money(line.leftMinor)} left</span>}
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${OUTCOME[line.outcome].tone}`}>{OUTCOME[line.outcome].label}</span>
            <span className="w-20 text-right tabular-nums">{money(line.appliedMinor)}</span>
          </li>
        ))}
      </ul>
      {untouched > 0 && (
        <p className="border-t border-border/60 px-4 py-2 text-xs text-muted-foreground">
          {untouched} more due {untouched === 1 ? "item stays" : "items stay"} outstanding.
        </p>
      )}
      {preview.unmatchedMinor > BigInt(0) && (
        <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-border/60 bg-warning/60 px-4 py-2.5 text-warning-foreground">
          <span className="text-xs">Unmatched: recorded, but explains no item until a statement does.</span>
          <span className="font-medium tabular-nums">{money(preview.unmatchedMinor)}</span>
        </div>
      )}
    </div>
  );
}

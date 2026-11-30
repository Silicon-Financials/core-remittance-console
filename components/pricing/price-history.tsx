import { Button } from "@/components/ui/button";
import { VERSION_STATE, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { versionState } from "@/features/pricing/pricing.rules";
import { SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PriceVersion } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface PriceHistoryProps {
  versions: PriceVersion[];
  current: PriceVersion | null;
  sendCurrency: string;
  receiveCurrency: string;
  onWithdraw: (version: PriceVersion) => void;
}

/** Every version published for the route, newest start first. Versions never change; only withdrawal moves them. */
export function PriceHistory({ versions, current, sendCurrency, receiveCurrency, onWithdraw }: PriceHistoryProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium">History</h3>
      {versions.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-5 text-center text-[13px] text-muted-foreground">No price has been published for this route.</p>
      )}
      {versions.length > 0 && (
        <ul className="divide-y rounded-xl border">
          {versions.map((version) => {
            const state = versionState(version, current, SAMPLE_PRICING_NOW);
            const badge = VERSION_STATE[state];
            const canWithdraw = state === "OFFERED" || state === "SCHEDULED";
            return (
              <li key={version.id} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block text-[13px] font-medium tabular-nums">
                    {formatRate(version.customerRate)} {receiveCurrency}
                    <span className="font-normal text-muted-foreground"> · {formatMinor(version.fixedFeeMinor, sendCurrency)} + {formatBps(version.feeBps)}</span>
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground tabular-nums">{formatDay(version.validFrom)} – {formatDay(version.validUntil)}</span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.tone}`}>{badge.label}</span>
                {canWithdraw && <Button variant="outline" size="sm" onClick={() => onWithdraw(version)}>Withdraw</Button>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

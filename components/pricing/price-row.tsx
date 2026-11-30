import { ArrowRightIcon } from "lucide-react";

import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { PAIR_STATE, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { pairOffer, versionMarginBps } from "@/features/pricing/pricing.rules";
import { SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PricePair } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface PriceRowProps {
  pair: PricePair;
  onOpen: (pair: PricePair) => void;
}

/** One route's offer: the rate and fee customers are quoted now, and what changes next. */
export function PriceRow({ pair, onOpen }: PriceRowProps) {
  const { state, current, next } = pairOffer(pair.versions, SAMPLE_PRICING_NOW);
  const badge = PAIR_STATE[state];
  const offered = state === "OFFERED" ? current : null;
  const { sendCurrency, receiveCurrency } = pair.corridor;

  const margin = offered ? versionMarginBps(offered) : null;

  return (
    <button
      type="button"
      onClick={() => onOpen(pair)}
      className="grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-3 text-start outline-none hover:bg-muted/40 focus-visible:bg-muted/60 @3xl/board:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.6fr)_minmax(0,0.9fr)_7.5rem]"
    >
      <span className="min-w-0 leading-tight">
        <span className="flex flex-wrap items-center gap-x-1.5 text-[13px] font-medium">
          <span className="whitespace-nowrap">{FUNDING_METHOD[pair.fundingMethod]}</span>
          <ArrowRightIcon className="size-3 text-muted-foreground" />
          <span className="whitespace-nowrap">{PAYOUT_METHOD[pair.payoutMethod]}</span>
        </span>
        {next?.status === "PUBLISHED" && <span className="mt-1 block text-xs text-muted-foreground">Next price from {formatDay(next.validFrom)}</span>}
        {next?.status === "WITHDRAWN" && <span className="mt-1 block text-xs text-warning-foreground">A withdrawn price starts {formatDay(next.validFrom)}</span>}
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {offered ? `${formatRate(offered.customerRate)} ${receiveCurrency}` : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Per 1 {sendCurrency}</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {margin === null ? "—" : formatBps(margin)}
        <span className="mt-1 block text-xs text-muted-foreground">Margin</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {offered ? `${formatMinor(offered.fixedFeeMinor, sendCurrency)} + ${formatBps(offered.feeBps)}` : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Fee, {sendCurrency}</span>
      </span>
      <span className="flex flex-col items-end gap-1 leading-tight">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.tone}`}>{badge.label}</span>
        {offered && <span className="text-xs text-muted-foreground">Until {formatDay(offered.validUntil)}</span>}
      </span>
    </button>
  );
}

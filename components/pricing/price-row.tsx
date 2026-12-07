import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { HAS_PRICE, NO_PRICE, ROUTE_OFF, ROUTE_ON, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { versionMarginBps } from "@/features/pricing/pricing.rules";
import type { PriceBoardRow } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface PriceRowProps {
  route: PriceBoardRow;
  onOpen: (route: PriceBoardRow) => void;
  onPublish: (route: PriceBoardRow) => void;
}

/** One route: the price it is quoted at now, what comes next, and whether the route itself is on. */
export function PriceRow({ route, onOpen, onPublish }: PriceRowProps) {
  const current = route.currentPrice;
  const next = route.nextPrice;
  const priceStatus = current ? HAS_PRICE : NO_PRICE;
  const routeStatus = route.enabled ? ROUTE_ON : ROUTE_OFF;
  const { sendCurrency, receiveCurrency } = route.corridor;
  const margin = current ? versionMarginBps(current) : null;

  return (
    <div className="relative grid min-h-16 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-4 px-5 py-3 hover:bg-muted/40 @3xl/board:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.6fr)_minmax(0,0.9fr)_8.5rem_auto]">
      <span className="min-w-0 leading-tight">
        {/* The route's name stretches over the row, so the whole row opens its price and history. */}
        <button type="button" onClick={() => onOpen(route)} className="flex flex-wrap items-center gap-x-1.5 text-start text-[13px] font-medium outline-none after:absolute after:inset-0 focus-visible:after:bg-muted/60">
          <span className="whitespace-nowrap">{FUNDING_METHOD[route.fundingMethod]}</span>
          <ArrowRightIcon className="size-3 text-muted-foreground" />
          <span className="whitespace-nowrap">{PAYOUT_METHOD[route.payoutMethod]}</span>
        </button>
        {next && (
          <span className="mt-1 block text-xs text-muted-foreground">
            Next price {formatRate(next.customerRate)} {receiveCurrency} from {formatDay(next.validFrom)}
          </span>
        )}
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {current ? `${formatRate(current.customerRate)} ${receiveCurrency}` : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Per 1 {sendCurrency}</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {margin === null ? "—" : formatBps(margin)}
        <span className="mt-1 block text-xs text-muted-foreground">Margin</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @3xl/board:block">
        {current ? `${formatMinor(current.fixedFeeMinor, sendCurrency)} + ${formatBps(current.feeBps)}` : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Fee, {sendCurrency}</span>
      </span>
      <span className="flex flex-col items-end gap-1 leading-tight">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${priceStatus.tone}`}>{priceStatus.label}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] ${routeStatus.tone}`}>{routeStatus.label}</span>
      </span>
      <Button variant="outline" size="sm" className="relative z-10" onClick={() => onPublish(route)}>Publish</Button>
    </div>
  );
}

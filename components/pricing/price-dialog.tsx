"use client";

import { ArrowRightIcon } from "lucide-react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { HAS_PRICE, NO_PRICE, ROUTE_OFF, ROUTE_ON, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { versionMarginBps } from "@/features/pricing/pricing.rules";
import type { PriceBoardRow, PriceHistoryRow } from "@/features/pricing/pricing.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import { PriceHistory } from "./price-history";
import { QuoteCheck } from "./quote-check";

interface PriceDialogProps {
  route: PriceBoardRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPublish: (route: PriceBoardRow) => void;
  onWithdraw: (version: PriceHistoryRow) => void;
}

export function PriceDialog({ route, isOpen, onOpenChange, onPublish, onWithdraw }: PriceDialogProps) {
  const { corridor } = route;
  const current = route.currentPrice;
  const priceStatus = current ? HAS_PRICE : NO_PRICE;
  const routeStatus = route.enabled ? ROUTE_ON : ROUTE_OFF;
  const margin = current ? versionMarginBps(current) : null;
  const copy = current ? { label: "Price ID", value: current.id } : { label: "Route ID", value: route.routeId };

  return (
    <RecordDialog
      title={`${FUNDING_METHOD[route.fundingMethod]} to ${PAYOUT_METHOD[route.payoutMethod].toLowerCase()}`}
      copy={copy}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      footer={<Button onClick={() => onPublish(route)}>Publish new price</Button>}
    >
      <div className="flex flex-col gap-6 px-5 pt-3 pb-2">
        <div className="-mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted-foreground">
          <CountryFlag country={corridor.originCountry} className="size-4" />{COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry}
          <ArrowRightIcon className="size-3" />
          <CountryFlag country={corridor.destinationCountry} className="size-4" />{COUNTRY_NAME[corridor.destinationCountry] ?? corridor.destinationCountry}
          <span className={`ms-auto rounded-full px-2 py-0.5 text-[11px] font-medium ${routeStatus.tone}`}>{routeStatus.label}</span>
        </div>

        <div className="rounded-xl border px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="leading-tight">
              <p className="text-xs text-muted-foreground">This route’s price</p>
              <p className="mt-1.5 text-2xl font-medium tabular-nums">{current ? `${formatRate(current.customerRate)} ${corridor.receiveCurrency}` : "None"}</p>
              {current && <p className="mt-1 text-xs text-muted-foreground">for 1 {corridor.sendCurrency}</p>}
            </div>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${priceStatus.tone}`}>{priceStatus.label}</span>
          </div>
          {!current && (
            <p className="mt-3 text-[13px] text-muted-foreground">
              No price is in effect on this route. An older price never comes back, so publish a new one to quote it.
            </p>
          )}
          {current && !route.enabled && (
            <p className="mt-3 text-[13px] text-muted-foreground">The route is off, so customers aren’t quoted this until it’s turned on.</p>
          )}
          {current && (
            <dl className="mt-4 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-t pt-3 text-[13px]">
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="tabular-nums">
                {formatRate(current.referenceRate)} {corridor.receiveCurrency}
                <span className="block text-xs text-muted-foreground">{current.referenceSource}, {formatDay(current.referenceObservedAt)} {formatTime(current.referenceObservedAt)}</span>
              </dd>
              <dt className="text-muted-foreground">Margin</dt>
              <dd className="tabular-nums">{margin === null ? "—" : formatBps(margin)} under reference</dd>
              <dt className="text-muted-foreground">Fee</dt>
              <dd className="tabular-nums">{formatMinor(current.fixedFeeMinor, corridor.sendCurrency)} {corridor.sendCurrency} + {formatBps(current.feeBps)} of the amount</dd>
              <dt className="text-muted-foreground">Valid</dt>
              <dd className="tabular-nums">{formatDay(current.validFrom)} – {formatDay(current.validUntil)}, {formatTime(current.validUntil)} UTC</dd>
            </dl>
          )}
        </div>

        {current && <QuoteCheck corridor={corridor} price={current} />}
        <PriceHistory route={route} onWithdraw={onWithdraw} />
      </div>
    </RecordDialog>
  );
}

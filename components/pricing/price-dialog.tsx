"use client";

import { ArrowRightIcon } from "lucide-react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { PAIR_STATE, formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { pairOffer, versionMarginBps } from "@/features/pricing/pricing.rules";
import { SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PricePair, PriceVersion } from "@/features/pricing/pricing.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import { PriceHistory } from "./price-history";
import { QuoteCheck } from "./quote-check";

interface PriceDialogProps {
  pair: PricePair;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPublish: (pair: PricePair) => void;
  onWithdraw: (version: PriceVersion) => void;
}

export function PriceDialog({ pair, isOpen, onOpenChange, onPublish, onWithdraw }: PriceDialogProps) {
  const { corridor } = pair;
  const { state, current } = pairOffer(pair.versions, SAMPLE_PRICING_NOW);
  const offered = state === "OFFERED" ? current : null;
  const badge = PAIR_STATE[state];
  const origin = COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry;

  const margin = offered ? versionMarginBps(offered) : null;

  const footer = <Button onClick={() => onPublish(pair)}>Publish new price</Button>;

  return (
    <RecordDialog
      title={`${FUNDING_METHOD[pair.fundingMethod]} to ${PAYOUT_METHOD[pair.payoutMethod].toLowerCase()}`}
      copy={{ label: "Price ID", value: current?.id ?? pair.key }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      footer={footer}
    >
      <div className="flex flex-col gap-6 px-5 pt-3 pb-2">
        <div className="-mt-1 flex items-center gap-2 text-[13px] text-muted-foreground">
          <CountryFlag country={corridor.originCountry} className="size-4" />{origin}
          <ArrowRightIcon className="size-3" />
          <CountryFlag country={corridor.destinationCountry} className="size-4" />The Gambia
        </div>

        <div className="rounded-xl border px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="leading-tight">
              <p className="text-xs text-muted-foreground">Customers are quoted</p>
              <p className="mt-1.5 text-2xl font-medium tabular-nums">
                {offered ? `${formatRate(offered.customerRate)} ${corridor.receiveCurrency}` : "Nothing"}
              </p>
              {offered && <p className="mt-1 text-xs text-muted-foreground">for 1 {corridor.sendCurrency}</p>}
            </div>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.tone}`}>{badge.label}</span>
          </div>
          {!offered && (
            <p className="mt-3 text-[13px] text-muted-foreground">
              {state === "NO_PRICE" && "No price has started on this route, so it can’t be quoted."}
              {state === "EXPIRED" && "The latest price has run out. Publish a new one to quote this route again."}
              {state === "WITHDRAWN" && "The latest price was withdrawn, and older prices don’t come back. Publish a new one to quote this route again."}
            </p>
          )}
          {offered && (
            <dl className="mt-4 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-t pt-3 text-[13px]">
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="tabular-nums">
                {formatRate(offered.referenceRate)} {corridor.receiveCurrency}
                <span className="block text-xs text-muted-foreground">{offered.referenceSource}, {formatDay(offered.referenceObservedAt)} {formatTime(offered.referenceObservedAt)}</span>
              </dd>
              <dt className="text-muted-foreground">Margin</dt>
              <dd className="tabular-nums">{margin === null ? "—" : formatBps(margin)} under reference</dd>
              <dt className="text-muted-foreground">Fee</dt>
              <dd className="tabular-nums">{formatMinor(offered.fixedFeeMinor, corridor.sendCurrency)} {corridor.sendCurrency} + {formatBps(offered.feeBps)} of the amount</dd>
              <dt className="text-muted-foreground">Valid</dt>
              <dd className="tabular-nums">{formatDay(offered.validFrom)} – {formatDay(offered.validUntil)}, {formatTime(offered.validUntil)} UTC</dd>
            </dl>
          )}
        </div>

        {offered && <QuoteCheck corridor={corridor} price={offered} />}
        <PriceHistory
          versions={pair.versions}
          current={current}
          sendCurrency={corridor.sendCurrency}
          receiveCurrency={corridor.receiveCurrency}
          onWithdraw={onWithdraw}
        />
      </div>
    </RecordDialog>
  );
}

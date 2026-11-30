"use client";

import { useState } from "react";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { parseRate, quotePrice } from "@/features/pricing/pricing.rules";
import type { PriceVersion } from "@/features/pricing/pricing.types";
import type { Corridor } from "@/features/corridor/corridor.types";
import { formatMinor, minorToInput, parseMinor } from "@/lib/money";

interface QuoteCheckProps {
  corridor: Corridor;
  price: PriceVersion;
}

/** What a customer sending a given amount would be quoted, worked out exactly as the API does. */
export function QuoteCheck({ corridor, price }: QuoteCheckProps) {
  const { sendCurrency, receiveCurrency } = corridor;
  const [amount, setAmount] = useState(minorToInput(String(BigInt(corridor.minSendMinor) * BigInt(10)), sendCurrency));
  const sendMinor = parseMinor(amount, sendCurrency);
  const rate = parseRate(price.customerRate);

  const quote = sendMinor !== null && rate !== null
    ? quotePrice({ sendMinor, sendCurrency, receiveCurrency, customerRate: rate, fixedFeeMinor: BigInt(price.fixedFeeMinor), feeBps: price.feeBps })
    : null;
  const isOutsideLimits = sendMinor !== null && (sendMinor < BigInt(corridor.minSendMinor) || sendMinor > BigInt(corridor.maxSendMinor));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="quote-check">Try an amount</Label>
          <InputGroup className="h-9 w-44">
            <InputGroupInput id="quote-check" inputMode="decimal" value={amount} className="tabular-nums" onChange={(event) => setAmount(event.target.value)} />
            <InputGroupAddon align="inline-end">{sendCurrency}</InputGroupAddon>
          </InputGroup>
        </div>
        {quote && (
          <div className="text-end leading-tight">
            <p className="text-xs text-muted-foreground">Recipient gets</p>
            <p className="mt-1 text-lg font-medium tabular-nums">{formatMinor(String(quote.receiveMinor), receiveCurrency)} <span className="text-sm text-muted-foreground">{receiveCurrency}</span></p>
          </div>
        )}
      </div>
      {quote && sendMinor !== null && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-xl bg-muted/50 px-4 py-3 text-[13px] tabular-nums">
          <dt className="text-muted-foreground">Fee</dt>
          <dd className="text-end">{formatMinor(String(quote.feeMinor), sendCurrency)} {sendCurrency}</dd>
          <dt className="text-muted-foreground">Customer pays</dt>
          <dd className="text-end font-medium">{formatMinor(String(sendMinor + quote.feeMinor), sendCurrency)} {sendCurrency}</dd>
        </dl>
      )}
      {sendMinor === null && <p className="text-xs text-destructive">Enter an amount, e.g. 250 or 250.50.</p>}
      {isOutsideLimits && (
        <p className="text-xs text-warning-foreground">
          Outside this corridor’s limits of {formatMinor(corridor.minSendMinor, sendCurrency)} – {formatMinor(corridor.maxSendMinor, sendCurrency)} {sendCurrency}, so it would be refused.
        </p>
      )}
    </div>
  );
}

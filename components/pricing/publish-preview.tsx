import { formatBps, formatRate } from "@/features/pricing/pricing.labels";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import type { PublishPriceForm } from "./use-publish-price";

/** What customers would be quoted under the draft, and what it replaces. */
export function PublishPreview({ form }: { form: PublishPriceForm }) {
  const { pair, offer, margin, samples, problems, startsAt, draft } = form;
  const { sendCurrency, receiveCurrency } = pair.corridor;
  const startsLater = draft.startMode === "LATER" && startsAt !== null;
  const offered = offer.state === "OFFERED" ? offer.current : null;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="rounded-xl border px-4 py-4">
        <p className="text-xs text-muted-foreground">Margin against the reference</p>
        <p className="mt-1.5 text-2xl font-medium tabular-nums">{margin === null ? "—" : formatBps(margin)}</p>
        {margin !== null && margin < BigInt(0) && (
          <p className="mt-2 text-xs text-warning-foreground">Customers get more than the reference rate, so every transfer loses on the exchange.</p>
        )}
      </div>

      {samples.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">Customers would be quoted</h3>
          <div className="rounded-xl border text-[13px] tabular-nums">
            <div className="grid grid-cols-3 gap-3 border-b px-4 py-2 text-xs text-muted-foreground">
              <span>Sends</span><span className="text-end">Fee</span><span className="text-end">Recipient gets</span>
            </div>
            {samples.map((sample) => (
              <div key={String(sample.sendMinor)} className="grid grid-cols-3 gap-3 border-b px-4 py-2.5 last:border-b-0">
                <span>{formatMinor(String(sample.sendMinor), sendCurrency)} {sendCurrency}</span>
                <span className="text-end text-muted-foreground">{formatMinor(String(sample.feeMinor), sendCurrency)}</span>
                <span className="text-end font-medium">{formatMinor(String(sample.receiveMinor), receiveCurrency)} {receiveCurrency}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">The smallest transfer, ten times that, and the largest. Fees round up, payouts round down.</p>
        </div>
      )}

      <div className="rounded-xl bg-muted/50 px-4 py-3 text-[13px] leading-relaxed">
        {!startsLater && offered && <>Replaces {formatRate(offered.customerRate)} {receiveCurrency} as soon as it’s published.</>}
        {!startsLater && !offered && <>Customers can be quoted this route as soon as it’s published.</>}
        {startsLater && startsAt !== null && (
          <>
            Starts {formatDay(new Date(startsAt).toISOString())}, {formatTime(new Date(startsAt).toISOString())} UTC.
            {offered && <> Until then customers keep getting {formatRate(offered.customerRate)} {receiveCurrency}.</>}
          </>
        )}
        <span className="mt-1 block text-xs text-muted-foreground">A published price can’t be edited, only withdrawn. To change it, publish another.</span>
      </div>

      {problems.length > 0 && (
        <ul className="flex flex-col gap-1 text-xs text-destructive">
          {problems.map((problem) => <li key={problem}>{problem}</li>)}
        </ul>
      )}
    </div>
  );
}

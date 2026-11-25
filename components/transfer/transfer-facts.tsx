import type { ReactNode } from "react";

import { CreatedIcon, FundingIcon, ReferenceIcon, StatusIcon } from "@/components/icons/detail-icons";
import type { IconComponent } from "@/components/icons/icon";
import { CashPickupIcon } from "@/components/icons/operations-icons";
import { CorridorsIcon } from "@/components/icons/settings-icons";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/transfer/transfer.labels";
import type { TransferDetail } from "@/features/transfer/transfer.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import { TransferStatusBadge } from "./transfer-status";

function Fact({ icon: Icon, label, children }: { icon: IconComponent; label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-9 grid-cols-[132px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[190px_minmax(0,1fr)]">
      <dt className="flex items-center gap-2.5 text-muted-foreground"><Icon />{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function AmountRow({ label, minor, currency, isTotal = false }: { label: string; minor: string; currency: string; isTotal?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${isTotal ? "border-t border-dashed pt-2 font-medium" : "text-muted-foreground"}`}>
      <dt>{label}</dt>
      <dd className="text-foreground tabular-nums">{formatMinor(minor, currency)} {currency}</dd>
    </div>
  );
}

export function TransferFacts({ transfer }: { transfer: TransferDetail }) {
  const { quote, beneficiary } = transfer;
  // Display only: the API sends ten decimal places.
  const rate = quote.customerRate.replace(/(\.\d{2}\d*?)0+$/, "$1");

  return (
    <>
      <dl className="mt-4 text-sm">
        <Fact icon={CreatedIcon} label="Created">
          {formatDay(transfer.createdAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(transfer.createdAt)}</span>
        </Fact>
        <Fact icon={StatusIcon} label="Status"><TransferStatusBadge status={transfer.status} /></Fact>
        <Fact icon={ReferenceIcon} label="Reference"><span className="font-mono text-[13px]">{transfer.reference}</span></Fact>
        <Fact icon={CorridorsIcon} label="Corridor">
          {quote.sendCurrency} to {quote.receiveCurrency}
          <span className="ms-1.5 text-muted-foreground tabular-nums">at {rate}</span>
        </Fact>
        <Fact icon={FundingIcon} label="Funding">{FUNDING_METHOD[quote.fundingMethod]}</Fact>
        <Fact icon={CashPickupIcon} label="Payout">
          {PAYOUT_METHOD[quote.payoutMethod]}
          <span className="ms-1.5 text-muted-foreground">
            {beneficiary.provider}{beneficiary.destinationLast4 && ` ending ${beneficiary.destinationLast4}`}
          </span>
        </Fact>
      </dl>
      <section className="mt-4 rounded-xl bg-muted/50 px-4 py-3.5">
        <h3 className="text-sm font-medium">Amounts</h3>
        <dl className="mt-2 flex flex-col gap-2 text-[13px]">
          <AmountRow label="Sent" minor={quote.sendAmountMinor} currency={quote.sendCurrency} />
          <AmountRow label="Fee" minor={quote.feeMinor} currency={quote.sendCurrency} />
          <AmountRow label="Customer pays" minor={quote.totalPayableMinor} currency={quote.sendCurrency} isTotal />
          <AmountRow label="Beneficiary receives" minor={quote.receiveAmountMinor} currency={quote.receiveCurrency} />
        </dl>
      </section>
    </>
  );
}

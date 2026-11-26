import Link from "next/link";

import { PanelEmpty } from "@/components/panel-empty";
import { TransferStatusLabel } from "@/components/transfer/transfer-status";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { CustomerBeneficiary, CustomerTransfer } from "@/features/customer/customer.types";
import { PAYOUT_METHOD } from "@/features/transfer/transfer.labels";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

export function CustomerTransfers({ transfers }: { transfers: CustomerTransfer[] }) {
  if (transfers.length === 0) return <PanelEmpty title="No transfers yet" detail="They appear once the customer sends." />;

  return (
    <ul className="flex flex-col">
      {transfers.map((transfer) => (
        <li key={transfer.id} className="flex items-center gap-3 border-b py-2.5 text-[13px] last:border-b-0">
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate">to {transfer.beneficiaryName}</p>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{transfer.reference}</p>
          </div>
          <TransferStatusLabel status={transfer.status} />
          <div className="w-32 text-right leading-tight tabular-nums">
            <p>{formatMinor(transfer.receiveAmountMinor, transfer.receiveCurrency)} {transfer.receiveCurrency}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{formatDay(transfer.createdAt)}</p>
          </div>
        </li>
      ))}
      <li className="pt-3">
        <Link href="/transfers" className="text-[13px] text-muted-foreground hover:text-foreground">See all in Transfers</Link>
      </li>
    </ul>
  );
}

export function CustomerBeneficiaries({ beneficiaries }: { beneficiaries: CustomerBeneficiary[] }) {
  if (beneficiaries.length === 0) return <PanelEmpty title="No beneficiaries" detail="The customer adds them in the app." />;

  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {beneficiaries.map((beneficiary) => (
        <li key={beneficiary.id} className={`rounded-xl border p-3 text-[13px] ${beneficiary.isArchived ? "opacity-60" : ""}`}>
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{beneficiary.fullName}</p>
            {beneficiary.isArchived && <span className="text-xs text-muted-foreground">Archived</span>}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {PAYOUT_METHOD[beneficiary.payoutMethod]}
            {beneficiary.provider && ` · ${beneficiary.provider}`}
            {beneficiary.destinationLast4 && ` ending ${beneficiary.destinationLast4}`}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{COUNTRY_NAME[beneficiary.country] ?? beneficiary.country}</p>
        </li>
      ))}
    </ul>
  );
}

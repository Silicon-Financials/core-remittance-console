"use client";

import { ListStatus } from "@/components/list-status";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { useCustomerBeneficiaries } from "@/features/customer/customer.hooks";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { PAYOUT_METHOD } from "@/features/transfer/transfer.labels";

interface CustomerBeneficiariesProps {
  customerId: string;
  isOpen: boolean;
}

export function CustomerBeneficiaries({ customerId, isOpen }: CustomerBeneficiariesProps) {
  const beneficiaries = useCustomerBeneficiaries(customerId, isOpen);

  if (!beneficiaries.data) {
    return <ListStatus isPending={beneficiaries.isPending} isError={beneficiaries.isError} what="their beneficiaries" onRetry={() => beneficiaries.refetch()} />;
  }

  const rows = beneficiaries.data.pages.flatMap((page) => page.data);
  if (rows.length === 0) return <PanelEmpty title="No beneficiaries" detail="The customer adds them in the app." />;

  return (
    <>
      <ul className="grid gap-2 sm:grid-cols-2">
        {rows.map((beneficiary) => (
          <li key={beneficiary.id} className="rounded-xl border p-3 text-[13px]">
            <p className="font-medium">{beneficiary.fullName}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {PAYOUT_METHOD[beneficiary.payoutMethod]}
              {beneficiary.provider && ` · ${beneficiary.provider}`}
              {beneficiary.destinationLast4 && ` ending ${beneficiary.destinationLast4}`}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{COUNTRY_NAME[beneficiary.country] ?? beneficiary.country}</p>
          </li>
        ))}
      </ul>
      {beneficiaries.hasNextPage && (
        <Button variant="outline" size="sm" className="mt-3" disabled={beneficiaries.isFetchingNextPage} onClick={() => beneficiaries.fetchNextPage()}>
          Show more
        </Button>
      )}
    </>
  );
}

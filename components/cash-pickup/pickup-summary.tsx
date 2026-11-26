import { formatMinor } from "@/lib/money";

interface PickupSummaryProps {
  amountMinor: string;
  currency: string;
  beneficiaryName: string;
}

export function PickupSummary({ amountMinor, currency, beneficiaryName }: PickupSummaryProps) {
  return (
    <>
      {formatMinor(amountMinor, currency)} {currency}
      <span className="text-muted-foreground"> to {beneficiaryName}</span>
    </>
  );
}

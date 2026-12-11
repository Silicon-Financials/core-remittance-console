import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import type { LedgerSummary } from "@/features/ledger/ledger.types";
import { formatMinor } from "@/lib/money";

export function LedgerStats({ summary }: { summary: LedgerSummary }) {
  const { currency } = summary;

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Books in {currency}</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-2">
        <StatColumn label="Customer funds awaiting payout" value={`${formatMinor(summary.customerFundsAwaitingPayoutMinor, currency)} ${currency}`}>
          <p className="text-xs leading-relaxed text-muted-foreground">Collected from customers and not yet paid out.</p>
        </StatColumn>
        <StatColumn label="Fee income this month" value={`${formatMinor(summary.feeIncomeThisMonthMinor, currency)} ${currency}`}>
          <p className="text-xs leading-relaxed text-muted-foreground">Fees earned on transfers paid out since the 1st (UTC).</p>
        </StatColumn>
      </div>
    </Card>
  );
}

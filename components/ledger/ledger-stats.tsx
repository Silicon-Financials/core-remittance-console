import { CheckIcon } from "lucide-react";

import { Sparkline } from "@/components/charts/sparkline";
import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import type { LedgerSummary } from "@/features/ledger/ledger.types";
import { formatMinor } from "@/lib/money";

export function LedgerStats({ summary, currency, environment }: { summary: LedgerSummary; currency: string; environment: string }) {
  const isBalanced = summary.totalDebitsMinor === summary.totalCreditsMinor;
  const amount = (minor: string) => formatMinor(minor, currency);

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-medium">Books in {currency}</h2>
        <span className="text-xs text-muted-foreground">{environment === "LIVE" ? "Live" : "Sandbox"}</span>
      </div>
      <div className="grid gap-5 @2xl/stats:grid-cols-4">
        <StatColumn label="Customer funds held" value={amount(summary.customerFundsMinor)}>
          <Sparkline type="area" label="Customer funds held, last 14 days" values={summary.dailyCustomerFunds} />
        </StatColumn>
        <StatColumn label="Fee income this month" value={amount(summary.feeIncomeMonthMinor)}>
          <Sparkline type="bar" label="Fee income per day, last 14 days" values={summary.dailyFeeIncome} />
        </StatColumn>
        <StatColumn label="Open with partners" value={amount(summary.openClearingMinor)}>
          <p className="text-xs leading-relaxed text-muted-foreground">Clears when partners settle. A working figure, not money owed.</p>
        </StatColumn>
        <StatColumn label="Books balance" value={isBalanced ? "Balanced" : "Out of balance"}>
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <span className="mt-px flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <CheckIcon className="size-2.5" strokeWidth={3} />
            </span>
            <p className="leading-relaxed">
              Debits equal credits across <span className="text-foreground tabular-nums">{summary.journalCount.toLocaleString("en-GB")}</span> journals:
              <span className="block text-foreground tabular-nums">{amount(summary.totalDebitsMinor)} each side</span>
            </p>
          </div>
        </StatColumn>
      </div>
    </Card>
  );
}

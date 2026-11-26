import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";

interface Health {
  label: string;
  dot: string;
}

const statusOf = (isOk: boolean, okText: string, badText: string): Health =>
  isOk ? { label: okText, dot: "bg-emerald-500" } : { label: badText, dot: "bg-amber-500" };

function HealthLine({ health }: { health: Health }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={`size-1.5 rounded-full ${health.dot}`} />
      {health.label}
    </p>
  );
}

// Counts only: balances in different currencies are never added together.
export function LiquidityStats({ accounts }: { accounts: LiquidityAccount[] }) {
  // Partners with no balance feed are left out of freshness: they never report.
  const reporting = accounts.filter((account) => account.latestBalance !== null);
  const freshCount = reporting.filter((account) => account.fresh).length;
  const waiting = accounts.reduce((sum, account) => sum + account.waitingPayouts, 0);
  const lowAccounts = reporting.filter((account) => Number(account.availableMinor ?? 0) < Number(account.bufferMinor));
  const lowNames = lowAccounts.map((account) => account.connection.label).join(" and ");
  const lowText = `${lowNames} ${lowAccounts.length === 1 ? "needs" : "need"} topping up`;
  const unexplained = accounts.filter((account) => (account.latestBalance?.estimatedUnexplainedDifferenceMinor ?? "0") !== "0");

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Float health</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-4">
        <StatColumn label="Balances fresh" value={`${freshCount} of ${reporting.length}`}>
          <HealthLine health={statusOf(freshCount === reporting.length, "All synced in the last 15 minutes", "A partner has not reported lately")} />
        </StatColumn>
        <StatColumn label="Payouts waiting" value={String(waiting)}>
          <HealthLine health={statusOf(waiting === 0, "Every payout had capacity", "Held until capacity frees up")} />
        </StatColumn>
        <StatColumn label="Running low" value={String(lowAccounts.length)}>
          <HealthLine health={statusOf(lowAccounts.length === 0, "All above their buffer", lowText)} />
        </StatColumn>
        <StatColumn label="Unexplained differences" value={String(unexplained.length)}>
          <HealthLine health={statusOf(unexplained.length === 0, "Partner balances match ours", "Explained once statements arrive")} />
        </StatColumn>
      </div>
    </Card>
  );
}

import { Sparkline } from "@/components/charts/sparkline";
import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import type { CustomerSummary } from "@/features/customer/customer.types";

const COUNT = new Intl.NumberFormat("en-GB");

export function CustomerStats({ summary }: { summary: CustomerSummary }) {
  // Marker sits on the meter at the approval rate.
  const marker = `${summary.approvalRate}%`;

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Customers</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-3">
        <StatColumn label="Total customers" value={COUNT.format(summary.total)} change={`+${summary.newThisMonth} this month`}>
          <Sparkline type="bar" label="Sign-ups per day, last 30 days" values={summary.dailySignups} />
        </StatColumn>
        <StatColumn label="KYC approval rate" value={`${summary.approvalRate}%`}>
          <div className="relative pt-3" role="img" aria-label={`${summary.approvalRate}% of reviewed customers approved`}>
            <span className="absolute top-0 -translate-x-1/2 border-x-4 border-t-[6px] border-x-transparent border-t-foreground" style={{ left: marker }} />
            <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
              <span className="flex-1 bg-red-400" />
              <span className="flex-1 bg-amber-400" />
              <span className="flex-1 bg-yellow-300" />
              <span className="flex-1 bg-lime-400" />
              <span className="flex-1 bg-emerald-500" />
            </div>
          </div>
        </StatColumn>
        <StatColumn label="Active senders" value={COUNT.format(summary.activeSenders)} change="+2.4%">
          <Sparkline type="area" label="Customers who sent each week, last 12 weeks" values={summary.weeklySenders} />
        </StatColumn>
      </div>
    </Card>
  );
}

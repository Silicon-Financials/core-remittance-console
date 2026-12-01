import { Sparkline } from "@/components/charts/sparkline";
import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import { formatChange, formatCount, formatGmd, percentChange, sumOf } from "@/features/analytics/analytics.rules";
import type { MonthStats } from "@/features/analytics/analytics.types";

interface HeadlineStatsProps {
  current: MonthStats[];
  previous: MonthStats[];
}

const revenueOf = (month: MonthStats) => month.feeRevenueGmd + month.fxRevenueGmd;
const customersOf = (month: MonthStats) => month.newCustomers + month.returningCustomers;

/** The four numbers an owner checks first, each against the same length of time just before. */
export function HeadlineStats({ current, previous }: HeadlineStatsProps) {
  const stats = [
    { label: "Revenue", pick: revenueOf, format: formatGmd, type: "area" as const },
    { label: "Paid out", pick: (month: MonthStats) => month.paidOutGmd, format: formatGmd, type: "area" as const },
    { label: "Transfers", pick: (month: MonthStats) => month.transfers, format: formatCount, type: "bar" as const },
    { label: "Customers who sent", pick: customersOf, format: formatCount, type: "bar" as const },
  ];

  return (
    <Card className="@container/stats px-5 py-4">
      {/* The grid sits inside the container: a container query can't measure the element it styles. */}
      <div className="grid gap-4 @2xl/stats:grid-cols-4 @2xl/stats:gap-5">
      {stats.map(({ label, pick, format, type }) => {
        const now = sumOf(current, pick);
        const change = percentChange(now, sumOf(previous, pick));
        const isDown = change !== null && change < 0;
        return (
          <StatColumn key={label} label={label} value={format(now)} change={formatChange(change)} changeTone={isDown ? "bad" : "good"}>
            <Sparkline label={`${label} by month`} values={current.map(pick)} type={type} height={36} />
          </StatColumn>
        );
      })}
      </div>
    </Card>
  );
}

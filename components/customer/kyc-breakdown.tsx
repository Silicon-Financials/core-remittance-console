import type { CSSProperties } from "react";

import { Card } from "@/components/ui/card";
import type { CustomerSummary } from "@/features/customer/customer.types";

const COUNT = new Intl.NumberFormat("en-GB");

export function KycBreakdown({ summary }: { summary: CustomerSummary }) {
  const { byKyc } = summary;
  const total = Object.values(byKyc).reduce((sum, count) => sum + count, 0);
  // Grouped by what staff do next: nothing, review, or chase the customer.
  const segments = [
    { label: "Approved", count: byKyc.APPROVED, bar: "bg-emerald-500" },
    { label: "In review", count: byKyc.PENDING_REVIEW, bar: "bg-indigo-500" },
    { label: "Needs customer", count: byKyc.CHANGES_REQUESTED + byKyc.NOT_STARTED, bar: "bg-amber-400" },
    { label: "Rejected", count: byKyc.REJECTED, bar: "bg-red-400" },
  ];

  return (
    <Card className="@container/kyc gap-4 px-5 py-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-base font-medium">KYC status</h2>
        <span className="text-xs text-muted-foreground tabular-nums">{COUNT.format(total)} customers</span>
      </div>
      <div className="grid flex-1 grid-cols-2 items-end gap-x-1 gap-y-5 @lg/kyc:flex">
        {segments.map((segment) => {
          const share = (segment.count / total) * 100;
          return (
            // Never narrower than its label, so a small share stays readable.
            <div key={segment.label} className="flex min-w-max flex-col gap-2 pe-3 @lg/kyc:flex-(--share)" style={{ "--share": `${segment.count} 1 0` } as CSSProperties}>
              <div className="ps-1">
                <p className="text-[11px] tracking-wider whitespace-nowrap text-muted-foreground uppercase">{segment.label}</p>
                <p className="mt-1 text-xl leading-none font-semibold tabular-nums">{COUNT.format(segment.count)}</p>
                <p className="mt-3 text-xs text-muted-foreground tabular-nums">{share.toFixed(1)}%</p>
              </div>
              <span className={`h-1.5 rounded-full ${segment.bar}`} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}

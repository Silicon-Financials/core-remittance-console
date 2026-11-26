import { Sparkline } from "@/components/charts/sparkline";
import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import { REVIEW_TARGET_HOURS } from "@/features/kyc/kyc.rules";
import type { KycSummary } from "@/features/kyc/kyc.types";

export function KycStats({ summary }: { summary: KycSummary }) {
  const { decidedThisWeek: decided } = summary;
  const decidedTotal = decided.APPROVED + decided.CHANGES_REQUESTED + decided.REJECTED;
  // The meter runs to twice the target, so the target sits in the middle.
  const waitShare = Math.min(summary.oldestWaitingHours / (REVIEW_TARGET_HOURS * 2), 1) * 100;
  const isOverTarget = summary.oldestWaitingHours > REVIEW_TARGET_HOURS;
  const weekly = summary.weeklyReviewHours;
  const reviewChange = weekly[weekly.length - 1] - weekly[weekly.length - 2];
  const decisions = [
    { label: "Approved", count: decided.APPROVED, bar: "bg-emerald-500" },
    { label: "Changes", count: decided.CHANGES_REQUESTED, bar: "bg-amber-400" },
    { label: "Rejected", count: decided.REJECTED, bar: "bg-red-400" },
  ];

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Review desk</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-4">
        <StatColumn label="Waiting for review" value={String(summary.inQueue)}>
          <Sparkline type="bar" label="Submissions per day, last 14 days" values={summary.dailySubmissions} />
        </StatColumn>
        <StatColumn label="Oldest waiting" value={`${summary.oldestWaitingHours}h`} change={isOverTarget ? "over target" : undefined} changeTone="bad">
          <div className="relative pt-3" role="img" aria-label={`Oldest submission has waited ${summary.oldestWaitingHours} hours; the target is ${REVIEW_TARGET_HOURS}`}>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className={`h-full rounded-full ${isOverTarget ? "bg-red-400" : "bg-emerald-500"}`} style={{ width: `${waitShare}%` }} />
            </div>
            <span className="absolute top-1.5 left-1/2 h-4 border-s-2 border-foreground/70" />
            <p className="mt-2 text-end text-[11px] text-muted-foreground">Target {REVIEW_TARGET_HOURS}h</p>
          </div>
        </StatColumn>
        <StatColumn label="Median review time" value={`${summary.medianReviewHours}h`} change={`${reviewChange.toFixed(1)}h`}>
          <Sparkline type="area" label="Median review hours per week, last 8 weeks" values={weekly} />
        </StatColumn>
        <StatColumn label="Decided this week" value={String(decidedTotal)}>
          <div className="flex flex-col gap-2">
            <div className="flex h-1.5 gap-0.5" aria-hidden>
              {decisions.map((decision) => <span key={decision.label} className={`rounded-full ${decision.bar}`} style={{ flexGrow: decision.count }} />)}
            </div>
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              {decisions.map((decision) => (
                <li key={decision.label} className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${decision.bar}`} />
                  {decision.label}
                  <span className="text-foreground tabular-nums">{decision.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </StatColumn>
      </div>
    </Card>
  );
}

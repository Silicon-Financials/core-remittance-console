import { Sparkline } from "@/components/charts/sparkline";
import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import { CASE_KIND } from "@/features/reconciliation/reconciliation.labels";
import { formatAge } from "@/lib/date";
import type { CaseKind, PartnerStatement, ReconciliationCase } from "@/features/reconciliation/reconciliation.types";

const DAY = 86_400_000;

interface ReconciliationStatsProps {
  cases: ReconciliationCase[];
  statements: PartnerStatement[];
  now: number;
}

export function ReconciliationStats({ cases, statements, now }: ReconciliationStatsProps) {
  const open = cases.filter((item) => item.resolvedAt === null);
  const openedToday = open.filter((item) => now - Date.parse(item.createdAt) < DAY).length;
  const openedPerDay = Array.from({ length: 14 }, (_, index) => {
    const dayEnd = now - (13 - index) * DAY;
    return cases.filter((item) => Date.parse(item.createdAt) <= dayEnd && Date.parse(item.createdAt) > dayEnd - DAY).length;
  });
  let oldestAt: string | null = null;
  for (const item of open) {
    if (oldestAt === null || item.createdAt < oldestAt) oldestAt = item.createdAt;
  }
  const oldest = oldestAt === null ? "none" : formatAge(oldestAt, now);
  let openedTotal = 0;
  for (const count of openedPerDay) openedTotal += count;
  const byKind = (Object.keys(CASE_KIND) as CaseKind[]).map((kind) => ({ kind, count: open.filter((item) => item.kind === kind).length }));

  // A line matches unless it found no operation or repeated one.
  let totalLines = 0;
  for (const statement of statements) totalLines += statement.lineCount;
  const unmatchedLines = cases.filter((item) => item.kind === "MISSING_PLATFORM" || item.kind === "DUPLICATE").length;
  const matchedShare = ((totalLines - unmatchedLines) / totalLines) * 100;

  const resolvedThisWeek = cases.filter((item) => item.resolvedAt !== null && now - Date.parse(item.resolvedAt) < 7 * DAY);
  const resolutions = [
    { label: "Result applied", count: resolvedThisWeek.filter((item) => item.resolution === "PARTNER_RESULT_APPLIED").length, bar: "bg-emerald-500" },
    { label: "Dismissed", count: resolvedThisWeek.filter((item) => item.resolution === "DISMISSED_FALSE_POSITIVE").length, bar: "bg-muted-foreground/40" },
  ];

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Statement checks</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-4">
        <StatColumn label="Open cases" value={String(open.length)} change={`oldest ${oldest}`} changeTone="bad">
          <div className="flex flex-col gap-2">
            <div className="flex h-1.5 gap-0.5" aria-hidden>
              {byKind.map((entry) => <span key={entry.kind} className={`rounded-full ${CASE_KIND[entry.kind].dot}`} style={{ flexGrow: entry.count }} />)}
            </div>
            <ul className="flex flex-col gap-1 text-[11px] text-muted-foreground">
              {byKind.map((entry) => (
                <li key={entry.kind} className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${CASE_KIND[entry.kind].dot}`} />
                  <span className="flex-1">{CASE_KIND[entry.kind].label}</span>
                  <span className="text-foreground tabular-nums">{entry.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </StatColumn>
        <StatColumn label="Opened, last 14 days" value={String(openedTotal)} change={openedToday > 0 ? `+${openedToday} today` : undefined} changeTone="bad">
          <Sparkline type="bar" label="Cases opened per day, last 14 days" values={openedPerDay} />
        </StatColumn>
        <StatColumn label="Lines matched" value={`${matchedShare.toFixed(1)}%`}>
          <div role="img" aria-label={`${totalLines - unmatchedLines} of ${totalLines} statement lines matched an operation`}>
            <div className="h-1.5 overflow-hidden rounded-full bg-red-400/70">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${matchedShare}%` }} />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground tabular-nums">
              {(totalLines - unmatchedLines).toLocaleString("en-GB")} of {totalLines.toLocaleString("en-GB")} lines, {statements.length} statements
            </p>
          </div>
        </StatColumn>
        <StatColumn label="Resolved this week" value={String(resolvedThisWeek.length)}>
          <div className="flex flex-col gap-2">
            <div className="flex h-1.5 gap-0.5" aria-hidden>
              {resolutions.map((entry) => <span key={entry.label} className={`rounded-full ${entry.bar}`} style={{ flexGrow: entry.count }} />)}
            </div>
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              {resolutions.map((entry) => (
                <li key={entry.label} className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${entry.bar}`} />
                  {entry.label}
                  <span className="text-foreground tabular-nums">{entry.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </StatColumn>
      </div>
    </Card>
  );
}

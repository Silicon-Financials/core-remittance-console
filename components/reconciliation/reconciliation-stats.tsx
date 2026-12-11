"use client";

import { useState } from "react";

import { StatColumn } from "@/components/stat-column";
import { Card } from "@/components/ui/card";
import { CASE_KIND } from "@/features/reconciliation/reconciliation.labels";
import type { CaseKind, ReconciliationSummary } from "@/features/reconciliation/reconciliation.types";
import { formatAge, formatDay } from "@/lib/date";

const KINDS = Object.keys(CASE_KIND) as CaseKind[];

export function ReconciliationStats({ summary }: { summary: ReconciliationSummary }) {
  const [now] = useState(() => Date.now());

  return (
    <Card className="@container/stats gap-4 px-5 py-5">
      <h2 className="text-base font-medium">Statement checks</h2>
      <div className="grid gap-5 @2xl/stats:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <StatColumn label="Open cases" value={String(summary.openCount)}>
          <div className="flex flex-col gap-2">
            {summary.openCount > 0 && (
              <div className="flex h-1.5 gap-0.5" aria-hidden>
                {KINDS.map((kind) => <span key={kind} className={`rounded-full ${CASE_KIND[kind].dot}`} style={{ flexGrow: summary.openByKind[kind] }} />)}
              </div>
            )}
            <ul className="grid gap-x-4 gap-y-1 text-[11px] text-muted-foreground @md/stats:grid-cols-2">
              {KINDS.map((kind) => (
                <li key={kind} className="flex items-center gap-1.5">
                  <span className={`size-1.5 rounded-full ${CASE_KIND[kind].dot}`} />
                  <span className="flex-1">{CASE_KIND[kind].label}</span>
                  <span className="text-foreground tabular-nums">{summary.openByKind[kind]}</span>
                </li>
              ))}
            </ul>
          </div>
        </StatColumn>
        <StatColumn label="Oldest open case" value={summary.oldestOpenAt === null ? "None" : formatAge(summary.oldestOpenAt, now)}>
          {summary.oldestOpenAt !== null && <p className="text-xs text-muted-foreground">Opened {formatDay(summary.oldestOpenAt)}</p>}
        </StatColumn>
      </div>
    </Card>
  );
}

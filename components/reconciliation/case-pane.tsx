"use client";

import Link from "next/link";
import { useState } from "react";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon, ReferenceIcon } from "@/components/icons/detail-icons";
import { TransfersIcon } from "@/components/icons/operations-icons";
import { PartnerConnectionsIcon } from "@/components/icons/settings-icons";
import { Button } from "@/components/ui/button";
import { CASE_KIND, RESOLUTION } from "@/features/reconciliation/reconciliation.labels";
import { applyBlocker, canResolveCase, resolveExternallyBlocker } from "@/features/reconciliation/reconciliation.rules";
import type { CaseAction, ReconciliationCase } from "@/features/reconciliation/reconciliation.types";
import { formatAge, formatDay, formatTime } from "@/lib/date";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { CaseCompare } from "./case-compare";
import { ResolveExternallyDialog } from "./resolve-externally-dialog";

interface CasePaneProps {
  item: ReconciliationCase;
  isResolving: boolean;
  onAction: (action: CaseAction) => void;
}

export function CasePane({ item, isResolving, onAction }: CasePaneProps) {
  const { role } = useBureau();
  const isOpen = item.resolvedAt === null;
  const canResolve = isOpen && canResolveCase(role);
  const blocker = applyBlocker(item);
  const [now] = useState(() => Date.now());
  const [isResolvingExternally, setResolvingExternally] = useState(false);
  const canResolveExternally = canResolve && resolveExternallyBlocker(item) === null;

  return (
    <div className="@container/file flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-lg font-medium"><span className={`size-2 rounded-full ${CASE_KIND[item.kind].dot}`} />{CASE_KIND[item.kind].label}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{CASE_KIND[item.kind].meaning}</p>
        </div>
        {canResolve && (
          <div className="flex gap-2">
            <Button variant="outline" disabled={isResolving} onClick={() => onAction("DISMISS")}>Dismiss</Button>
            {blocker === null && <Button disabled={isResolving} onClick={() => onAction("APPLY")}>Apply partner result</Button>}
            {canResolveExternally && <Button disabled={isResolving} onClick={() => setResolvingExternally(true)}>Resolve externally</Button>}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 px-5 py-5">
        {!isOpen && item.resolution && (
          <div className="rounded-lg bg-success px-3 py-2.5 text-[13px] text-success-foreground">
            <p className="font-medium">{RESOLUTION[item.resolution]}</p>
            <p className="mt-0.5 opacity-90">
              {item.resolvedBy ?? "A former staff member"} · {formatAge(item.resolvedAt ?? item.createdAt, now)} ago · “{item.resolutionReason}”
            </p>
            {item.correctionReference && <p className="mt-0.5 opacity-90">Correction reference <span className="font-mono">{item.correctionReference}</span></p>}
          </div>
        )}
        <CaseCompare item={item} />
        {isOpen && item.kind === "STATUS_VARIANCE" && blocker !== null && (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-[13px] text-muted-foreground">Can’t apply the partner’s result: {blocker}</p>
        )}
        {isOpen && item.kind !== "STATUS_VARIANCE" && (
          <p className="rounded-lg bg-muted/60 px-3 py-2 text-[13px] text-muted-foreground">
            A real difference stays open until it is corrected with the partner. Dismiss only a false alarm.
          </p>
        )}
        {item.detail.reason && item.kind === "MISSING_PLATFORM" && (
          <p className="text-[13px] text-muted-foreground">Why it didn’t match: {item.detail.reason}.</p>
        )}
        <dl className="text-sm">
          <FactRow icon={PartnerConnectionsIcon} label="Partner">{item.connection.label}</FactRow>
          {item.statementLine && (
            <FactRow icon={ReferenceIcon} label="Statement">Line {item.statementLine.lineNumber}</FactRow>
          )}
          <FactRow icon={TransfersIcon} label="Transfer">
            {item.operation?.transfer ? (
              <Link href="/transfers" className="font-mono text-xs hover:underline">{item.operation.transfer.reference}</Link>
            ) : (
              <span className="text-muted-foreground">None matched</span>
            )}
          </FactRow>
          <FactRow icon={CreatedIcon} label="Opened">
            {formatDay(item.createdAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(item.createdAt)}</span>
          </FactRow>
        </dl>
      </div>
      {isResolvingExternally && <ResolveExternallyDialog item={item} onClose={() => setResolvingExternally(false)} />}
    </div>
  );
}

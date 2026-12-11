"use client";

import { useState } from "react";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon, ReferenceIcon } from "@/components/icons/detail-icons";
import { ExceptionIcon } from "@/components/icons/overview-icons";
import { Pager } from "@/components/pager";
import { RecordDialog } from "@/components/record-dialog";
import { LINE_REVIEW, LINE_STATUS } from "@/features/reconciliation/reconciliation.labels";
import { lineReview } from "@/features/reconciliation/reconciliation.rules";
import { useStatementLines } from "@/features/reconciliation/reconciliation.hooks";
import type { PartnerStatement } from "@/features/reconciliation/reconciliation.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import { formatPeriod } from "./statement-period";

interface StatementDialogProps {
  statement: PartnerStatement;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function StatementDialog({ statement, isOpen, onOpenChange }: StatementDialogProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const linesPage = useStatementLines(statement.id, { page, limit });
  const lines = linesPage.data?.data ?? [];

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  return (
    <RecordDialog
      title={`${statement.connection.label} statement`}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <dl className="px-5 pt-2 pb-4 text-sm">
        <FactRow icon={CreatedIcon} label="Period">{formatPeriod(statement)}</FactRow>
        <FactRow icon={ReferenceIcon} label="Checked">
          {formatDay(statement.importedAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(statement.importedAt)}</span>
        </FactRow>
        <FactRow icon={ExceptionIcon} label="Open cases">
          <span className="tabular-nums">{statement.openCaseCount}</span>
          <span className="ms-1.5 text-muted-foreground tabular-nums">of {statement.lineCount.toLocaleString("en-GB")} lines</span>
        </FactRow>
      </dl>
      {linesPage.isError && <p className="border-t px-5 py-4 text-[13px] text-muted-foreground">The statement&apos;s lines could not be loaded.</p>}
      <ul className="border-t text-[13px]">
        {lines.map((line) => {
          const review = LINE_REVIEW[lineReview(line)];
          let reference = "No partner reference";
          if (line.externalRef) reference = line.externalRef;
          return (
            <li key={line.lineNumber} className="flex items-center gap-3 border-b px-5 py-2.5">
              <span className="w-7 text-xs text-muted-foreground tabular-nums">{line.lineNumber}</span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-mono text-xs">{reference}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{LINE_STATUS[line.status]} · {formatTime(line.occurredAt)}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="text-xs text-muted-foreground">{line.currency}</span> {formatMinor(line.amountMinor, line.currency)}
              </span>
              <span className={`flex w-28 items-center gap-1.5 text-xs ${review.text}`}>
                <span className={`size-1.5 rounded-full ${review.dot}`} />
                {review.label}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="px-3 pt-2"><Pager page={page} limit={limit} total={statement.lineCount} onPageChange={setPage} onLimitChange={changeLimit} /></div>
    </RecordDialog>
  );
}

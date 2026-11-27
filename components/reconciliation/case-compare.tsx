import { LINE_STATUS, OPERATION_KIND, OPERATION_STATUS } from "@/features/reconciliation/reconciliation.labels";
import type { ReconciliationCase } from "@/features/reconciliation/reconciliation.types";
import { formatMinor } from "@/lib/money";

interface CompareRow {
  label: string;
  ours: string | null;
  theirs: string | null;
  isMono?: boolean;
}

const moneyOf = (amountMinor: string | undefined, currency: string | undefined) => {
  if (!amountMinor || !currency) return null;
  return `${formatMinor(amountMinor, currency)} ${currency}`;
};

/** Our record beside the partner's line, field by field; a field both sides hold differently is marked. */
export function CaseCompare({ item }: { item: ReconciliationCase }) {
  const { detail, operation } = item;
  const hasOurs = operation !== null;
  const hasTheirs = item.statementLine !== null;

  let ourKind: string | null = null;
  if (operation) ourKind = OPERATION_KIND[operation.kind];
  let theirKind: string | null = null;
  if (detail.lineKind) theirKind = OPERATION_KIND[detail.lineKind];
  let ourStatus: string | null = null;
  if (detail.operationStatus) ourStatus = OPERATION_STATUS[detail.operationStatus];
  let theirStatus: string | null = null;
  if (detail.lineStatus) theirStatus = LINE_STATUS[detail.lineStatus];

  const rows: CompareRow[] = [
    { label: "Type", ours: ourKind, theirs: theirKind },
    { label: "Amount", ours: moneyOf(detail.operationAmountMinor, detail.operationCurrency), theirs: moneyOf(detail.lineAmountMinor, detail.lineCurrency) },
    { label: "Result", ours: ourStatus, theirs: theirStatus },
    { label: "Request key", ours: detail.operationRequestKey ?? null, theirs: detail.lineRequestKey ?? null, isMono: true },
    { label: "Partner reference", ours: detail.operationExternalRef ?? null, theirs: detail.lineExternalRef ?? null, isMono: true },
  ];

  const cell = (value: string | null, hasSide: boolean, isMono: boolean | undefined) => {
    if (!hasSide) return <span className="text-muted-foreground/60">—</span>;
    if (value === null) return <span className="text-muted-foreground">None</span>;
    return <span className={isMono ? "font-mono text-xs break-all" : undefined}>{value}</span>;
  };

  return (
    <div className="overflow-hidden rounded-xl border text-[13px]">
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1fr)] @lg/file:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] bg-muted/40 text-xs text-muted-foreground">
        <span className="px-3 py-2.5" />
        <span className="border-s px-3 py-2.5">Our record{!hasOurs && <span className="block text-red-600 dark:text-red-400">None found</span>}</span>
        <span className="border-s px-3 py-2.5">
          Partner statement{item.statementLine && <span className="ms-1 tabular-nums">· line {item.statementLine.lineNumber}</span>}
          {!hasTheirs && <span className="block text-red-600 dark:text-red-400">Not on the statement</span>}
        </span>
      </div>
      {rows.map((row) => {
        const isDifferent = row.ours !== null && row.theirs !== null && row.ours !== row.theirs;
        return (
          <div key={row.label} className={`grid grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1fr)] @lg/file:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] border-t ${isDifferent ? "bg-warning/50" : ""}`}>
            <span className="flex flex-wrap items-center gap-1.5 px-3 py-2.5 text-muted-foreground">
              {row.label}
              {isDifferent && <span className="rounded bg-warning px-1 text-[10px] font-medium text-warning-foreground">Differs</span>}
            </span>
            <span className="border-s px-3 py-2.5 tabular-nums">{cell(row.ours, hasOurs, row.isMono)}</span>
            <span className="border-s px-3 py-2.5 tabular-nums">{cell(row.theirs, hasTheirs, row.isMono)}</span>
          </div>
        );
      })}
    </div>
  );
}

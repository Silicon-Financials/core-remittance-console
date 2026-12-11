"use client";

import { useState } from "react";

import { LoadMore } from "@/components/load-more";
import { PanelEmpty } from "@/components/panel-empty";
import { SearchInput } from "@/components/search-input";
import { CASE_KIND } from "@/features/reconciliation/reconciliation.labels";
import type { ReconciliationCase } from "@/features/reconciliation/reconciliation.types";
import { formatAge } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface CaseQueueProps {
  cases: ReconciliationCase[];
  selectedId: string | null;
  search: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onSearchChange: (search: string) => void;
  onSelect: (item: ReconciliationCase) => void;
}

/** The amount the case is about: the statement's when there is a line, ours otherwise. */
const amountOf = (item: ReconciliationCase) => {
  const { detail } = item;
  if (detail.lineAmountMinor && detail.lineCurrency) return `${formatMinor(detail.lineAmountMinor, detail.lineCurrency)} ${detail.lineCurrency}`;
  if (detail.operationAmountMinor && detail.operationCurrency) return `${formatMinor(detail.operationAmountMinor, detail.operationCurrency)} ${detail.operationCurrency}`;
  return "";
};

export function CaseQueue({ cases, selectedId, search, hasNextPage, isFetchingNextPage, onLoadMore, onSearchChange, onSelect }: CaseQueueProps) {
  const [now] = useState(() => Date.now());
  return (
    <div className="flex min-h-0 flex-col border-b @4xl/desk:border-e @4xl/desk:border-b-0">
      <div className="border-b px-3 py-2.5 [&_[data-slot=input-group]]:w-full">
        <SearchInput label="Transfer or partner reference" value={search} onChange={onSearchChange} />
      </div>
      <ul aria-label="Cases, newest first" className="no-scrollbar max-h-80 overflow-y-auto p-1.5 @4xl/desk:max-h-none @4xl/desk:flex-1">
        {cases.length === 0 && <li><PanelEmpty title="Nothing here" detail="No cases match." /></li>}
        {cases.map((item) => {
          const reference = item.operation?.transfer?.reference ?? `Line ${item.statementLine?.lineNumber}`;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === selectedId ? "true" : undefined}
                onClick={() => onSelect(item)}
                className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-start outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-current:bg-muted"
              >
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${CASE_KIND[item.kind].dot}`} />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-medium">{CASE_KIND[item.kind].label}</span>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{formatAge(item.createdAt, now)}</span>
                  </span>
                  <span className="mt-1 flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                    <span className="truncate">{item.connection.label} · <span className="font-mono">{reference}</span></span>
                    <span className="shrink-0 tabular-nums">{amountOf(item)}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <LoadMore hasNextPage={hasNextPage} isFetchingNextPage={isFetchingNextPage} onLoadMore={onLoadMore} />
    </div>
  );
}

"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { ReconciliationIcon } from "@/components/icons/operations-icons";
import { ListStatus } from "@/components/list-status";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { useDebounce } from "@/hooks/use-debounce";
import { CASE_ACTIONS } from "@/features/reconciliation/reconciliation.actions";
import { useCases, useReconciliationSummary, useResolveCase } from "@/features/reconciliation/reconciliation.hooks";
import { CASE_KIND } from "@/features/reconciliation/reconciliation.labels";
import type { CaseAction, CaseKind, CaseStatus } from "@/features/reconciliation/reconciliation.types";
import { CasePane } from "./case-pane";
import { CaseQueue } from "./case-queue";
import { ReconciliationStats } from "./reconciliation-stats";
import { StatementList } from "./statement-list";

const SEARCH_DELAY_MS = 300;

// CASE_KIND already carries a label and dot per kind, the shape FilterChips takes.
const KIND_FILTERS: Record<CaseKind, { label: string; dot: string }> = CASE_KIND;

export function ReconciliationView() {
  const [status, setStatus] = useState<CaseStatus>("open");
  const [kind, setKind] = useState<CaseKind | null>(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState<CaseAction | null>(null);
  const settledSearch = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const summary = useReconciliationSummary();
  const cases = useCases({ status, kind, search: settledSearch });
  const resolve = useResolveCase();

  const rows = cases.data?.pages.flatMap((page) => page.data) ?? [];
  const selected = rows.find((item) => item.id === selectedId) ?? rows[0];
  const hasStatements = (summary.data?.statementCount ?? 0) > 0;

  const statusOptions: { value: CaseStatus; label: string }[] = [
    { value: "open", label: `Open ${summary.data?.openCount ?? ""}` },
    { value: "resolved", label: `Resolved ${summary.data?.resolvedCount ?? ""}` },
  ];

  const changeStatus = (next: CaseStatus) => {
    setStatus(next);
    setSelectedId(null);
  };
  const changeKind = (next: CaseKind | null) => {
    setKind(next);
    setSelectedId(null);
  };

  const confirm = (reason: string | null) => {
    if (selected && action && reason) resolve.mutate({ caseId: selected.id, action, reason });
    setAction(null);
  };

  // No statement yet is a different story from a clean one.
  let emptyTitle = "No open cases";
  let emptyDetail = "Every line of every statement matched.";
  if (!hasStatements) {
    emptyTitle = "No statements yet";
    emptyDetail = "Cases appear here once a partner statement has been checked.";
  }
  if (status === "resolved") {
    emptyTitle = "No resolved cases";
    emptyDetail = "Cases you apply or dismiss show here.";
  }
  if (settledSearch !== "" || kind !== null) {
    emptyTitle = "Nothing here";
    emptyDetail = "No cases match.";
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Reconciliation" description="Partner statements checked line by line against our records. Each difference is a case." />
      {summary.data && hasStatements && <ReconciliationStats summary={summary.data} />}
      <div className="no-scrollbar -mx-4 flex items-center gap-3 overflow-x-auto px-4 py-1">
        <Segmented label="Cases" value={status} options={statusOptions} onChange={changeStatus} />
        <span className="h-5 shrink-0 border-s" />
        <FilterChips label="Filter by kind" value={kind} options={KIND_FILTERS} onChange={changeKind} />
      </div>
      <Card className="@container/desk gap-0 overflow-hidden py-0">
        {!cases.data && <ListStatus isPending={cases.isPending} isError={cases.isError} what="cases" onRetry={() => cases.refetch()} />}
        {cases.data && (
          <div className={`grid transition-opacity @4xl/desk:min-h-[560px] @4xl/desk:grid-cols-[320px_minmax(0,1fr)] ${cases.isPlaceholderData ? "opacity-60" : ""}`}>
            <CaseQueue
              cases={rows}
              selectedId={selected?.id ?? null}
              search={search}
              hasNextPage={cases.hasNextPage}
              isFetchingNextPage={cases.isFetchingNextPage}
              onLoadMore={() => cases.fetchNextPage()}
              onSearchChange={setSearch}
              onSelect={(item) => setSelectedId(item.id)}
            />
            {selected && <CasePane key={selected.id} item={selected} isResolving={resolve.isPending} onAction={setAction} />}
            {!selected && <PanelEmpty title={emptyTitle} detail={emptyDetail} />}
          </div>
        )}
      </Card>
      <StatementList />
      {selected && action && (
        <ConfirmDialog
          {...CASE_ACTIONS[action]}
          icon={ReconciliationIcon}
          summary={<>{CASE_KIND[selected.kind].label}<span className="text-muted-foreground"> · {selected.connection.label}</span></>}
          onConfirm={confirm}
          onClose={() => setAction(null)}
        />
      )}
    </div>
  );
}

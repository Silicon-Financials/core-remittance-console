"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { ReconciliationIcon } from "@/components/icons/operations-icons";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { CASE_ACTIONS } from "@/features/reconciliation/reconciliation.actions";
import { CASE_KIND } from "@/features/reconciliation/reconciliation.labels";
import { SAMPLE_CASES, SAMPLE_RECON_NOW, SAMPLE_STATEMENTS } from "@/features/reconciliation/reconciliation.sample";
import type { CaseAction, CaseKind, PartnerStatement } from "@/features/reconciliation/reconciliation.types";
import { matchesSearch } from "@/lib/search";
import { toast } from "@/lib/toast";
import { CasePane } from "./case-pane";
import { CaseQueue } from "./case-queue";
import { ReconciliationStats } from "./reconciliation-stats";
import { StatementDialog } from "./statement-dialog";
import { StatementTable } from "./statement-table";

type CaseStatus = "open" | "resolved";

// CASE_KIND already carries a label and dot per kind, the shape FilterChips takes.
const KIND_FILTERS: Record<CaseKind, { label: string; dot: string }> = CASE_KIND;

const openCount = SAMPLE_CASES.filter((item) => item.resolvedAt === null).length;
const STATUS_OPTIONS: { value: CaseStatus; label: string }[] = [
  { value: "open", label: `Open ${openCount}` },
  { value: "resolved", label: `Resolved ${SAMPLE_CASES.length - openCount}` },
];

export function ReconciliationView() {
  const [status, setStatus] = useState<CaseStatus>("open");
  const [kind, setKind] = useState<CaseKind | null>(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState<CaseAction | null>(null);
  const [statement, setStatement] = useState<PartnerStatement | null>(null);

  // Newest first, matching the API.
  const cases = SAMPLE_CASES.filter((item) => {
    if ((item.resolvedAt === null) !== (status === "open")) return false;
    if (kind !== null && item.kind !== kind) return false;
    const references: string[] = [];
    for (const value of [item.operation?.transfer?.reference, item.detail.lineExternalRef, item.detail.operationExternalRef, item.detail.lineRequestKey]) {
      if (value) references.push(value);
    }
    return matchesSearch(search, references);
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const selected = cases.find((item) => item.id === selectedId) ?? cases[0];

  const changeStatus = (next: CaseStatus) => {
    setStatus(next);
    setSelectedId(null);
  };
  const changeKind = (next: CaseKind | null) => {
    setKind(next);
    setSelectedId(null);
  };

  const finishAction = () => {
    toast("Sample data: nothing was sent");
    setAction(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Reconciliation" description="Partner statements checked line by line against our records. Each difference is a case." />
      <ReconciliationStats cases={SAMPLE_CASES} statements={SAMPLE_STATEMENTS} now={SAMPLE_RECON_NOW} />
      <div className="no-scrollbar -mx-4 flex items-center gap-3 overflow-x-auto px-4 py-1">
        <Segmented label="Cases" value={status} options={STATUS_OPTIONS} onChange={changeStatus} />
        <span className="h-5 shrink-0 border-s" />
        <FilterChips label="Filter by kind" value={kind} options={KIND_FILTERS} onChange={changeKind} />
      </div>
      <Card className="@container/desk gap-0 overflow-hidden py-0">
        <div className="grid @4xl/desk:min-h-[560px] @4xl/desk:grid-cols-[320px_minmax(0,1fr)]">
          <CaseQueue cases={cases} selectedId={selected?.id ?? null} search={search} onSearchChange={setSearch} onSelect={(item) => setSelectedId(item.id)} />
          {selected ? <CasePane key={selected.id} item={selected} onAction={setAction} /> : <PanelEmpty title="No cases" detail="Every line of every statement matched." />}
        </div>
      </Card>
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b px-5 py-4">
          <h2 className="text-base font-medium">Statements</h2>
          <p className="text-xs text-muted-foreground">Partner statements and their reconciliation results.</p>
        </div>
        <StatementTable statements={SAMPLE_STATEMENTS} onOpen={setStatement} />
      </Card>
      {selected && action && (
        <ConfirmDialog
          {...CASE_ACTIONS[action]}
          icon={ReconciliationIcon}
          summary={<>{CASE_KIND[selected.kind].label}<span className="text-muted-foreground"> · {selected.connection.label}</span></>}
          onConfirm={finishAction}
          onClose={() => setAction(null)}
        />
      )}
      {statement && <StatementDialog key={statement.id} statement={statement} isOpen onOpenChange={(isOpen) => !isOpen && setStatement(null)} />}
    </div>
  );
}

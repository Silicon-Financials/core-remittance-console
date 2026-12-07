"use client";

import { useState } from "react";

import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { useCurrencyCaps, useSetCurrencyLimit } from "@/features/currency-limit/currency-limit.hooks";
import { canEditLimits } from "@/features/currency-limit/currency-limit.rules";
import type { CurrencyCap, CurrencyLimitInput } from "@/features/currency-limit/currency-limit.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { LimitDialog } from "./limit-dialog";
import { LimitRow } from "./limit-row";

export function CurrencyLimitsView() {
  const { role } = useBureau();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [editing, setEditing] = useState<CurrencyCap | null>(null);
  const caps = useCurrencyCaps({ page, limit });
  const setCurrencyLimit = useSetCurrencyLimit();
  const canEdit = canEditLimits(role);

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  // The dialog stays open on a failure, so the amounts aren't lost.
  const save = (cap: CurrencyCap, input: CurrencyLimitInput) =>
    setCurrencyLimit.mutate({ currency: cap.sendCurrency, input }, { onSuccess: () => setEditing(null) });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Currency Limits" description="The most one customer can send in each currency, over any 24 hours and any 30 days." />
      <Card className="@container/limits gap-0 overflow-hidden py-0">
        <div className="border-b px-5 py-3.5">
          <h2 className="text-base font-medium">Per customer, by send currency</h2>
        </div>
        {!caps.data && <ListStatus isPending={caps.isPending} isError={caps.isError} what="your currency limits" onRetry={() => caps.refetch()} />}
        {caps.data && caps.data.data.length === 0 && <PanelEmpty title="No currencies yet" detail="Add a corridor first; its send currency shows up here." />}
        {caps.data && (
          // Dimmed while the next page replaces the one still showing.
          <ul className={`divide-y transition-opacity ${caps.isPlaceholderData ? "opacity-60" : ""}`}>
            {caps.data.data.map((cap) => (
              <li key={cap.sendCurrency}><LimitRow cap={cap} onOpen={canEdit ? setEditing : undefined} /></li>
            ))}
          </ul>
        )}
        {caps.data && <Pager page={page} limit={limit} total={caps.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />}
      </Card>
      {editing && (
        <LimitDialog
          key={editing.sendCurrency}
          cap={editing}
          isSaving={setCurrencyLimit.isPending}
          onSave={(input) => save(editing, input)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

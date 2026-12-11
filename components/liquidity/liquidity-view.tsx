"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLiquidityAccounts, useUpdateBuffer } from "@/features/liquidity/liquidity.hooks";
import { canManageLiquidity } from "@/features/liquidity/liquidity.rules";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { AccountDetail } from "./account-detail";
import { AddAccountDialog } from "./add-account-dialog";
import { BufferDialog } from "./buffer-dialog";
import { CapacityList } from "./capacity-list";
import { LiquidityStats } from "./liquidity-stats";

export function LiquidityView() {
  const { role } = useBureau();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditingBuffer, setEditingBuffer] = useState(false);
  const [isAdding, setAdding] = useState(false);
  const accounts = useLiquidityAccounts({ page, limit });
  const updateBuffer = useUpdateBuffer();
  const canManage = canManageLiquidity(role);

  const rows = accounts.data?.data ?? [];
  // Read from the list, so the detail shows the account as last saved; falls back to the page's first.
  const selected = rows.find((account) => account.id === selectedId) ?? rows[0];

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const saveBuffer = (bufferMinor: string, reason: string) => {
    if (!selected) return;
    updateBuffer.mutate({ accountId: selected.id, bufferMinor, reason }, { onSuccess: () => setEditingBuffer(false) });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Liquidity" description="The balance you hold with each payout partner, and how much new payouts can still use." />
        {canManage && <Button onClick={() => setAdding(true)}><PlusIcon />Add balance account</Button>}
      </div>
      {!accounts.data && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={accounts.isPending} isError={accounts.isError} what="your balance accounts" onRetry={() => accounts.refetch()} />
        </Card>
      )}
      {accounts.data && rows.length === 0 && (
        <Card className="gap-0 py-0">
          <PanelEmpty title="No balance accounts" detail="Add one for each partner whose payouts you fund in advance." />
        </Card>
      )}
      {selected && (
        <>
          <LiquidityStats accounts={rows} />
          <div className="grid items-start gap-4 @4xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
            <div className={`flex min-w-0 flex-col gap-4 transition-opacity ${accounts.isPlaceholderData ? "opacity-60" : ""}`}>
              <CapacityList accounts={rows} selectedId={selected.id} onSelect={(account) => setSelectedId(account.id)} />
              <Card className="gap-0 py-0 [&>div]:border-t-0">
                <Pager page={page} limit={limit} total={accounts.data?.pagination.total ?? 0} onPageChange={setPage} onLimitChange={changeLimit} />
              </Card>
            </div>
            <AccountDetail key={selected.id} account={selected} canEditBuffer={canManage} onEditBuffer={() => setEditingBuffer(true)} />
          </div>
        </>
      )}
      {selected?.latestBalance && isEditingBuffer && (
        <BufferDialog account={selected} isSaving={updateBuffer.isPending} onSave={saveBuffer} onClose={() => setEditingBuffer(false)} />
      )}
      {isAdding && <AddAccountDialog onClose={() => setAdding(false)} />}
    </div>
  );
}

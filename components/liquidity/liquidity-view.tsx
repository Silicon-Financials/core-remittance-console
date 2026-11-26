"use client";

import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { SAMPLE_LIQUIDITY_ACCOUNTS } from "@/features/liquidity/liquidity.sample";
import { toast } from "@/lib/toast";
import { AccountDetail } from "./account-detail";
import { BufferDialog } from "./buffer-dialog";
import { CapacityList } from "./capacity-list";
import { LiquidityStats } from "./liquidity-stats";
import { TopUpList } from "./top-up-list";

export function LiquidityView() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditingBuffer, setEditingBuffer] = useState(false);

  const accounts = SAMPLE_LIQUIDITY_ACCOUNTS;
  const selected = accounts.find((account) => account.id === selectedId) ?? accounts[0];

  const saveBuffer = () => {
    toast("Sample data: nothing was sent");
    setEditingBuffer(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Liquidity" description="Dalasi float with each payout partner, and how much new payouts can still use." />
      {accounts.length > 0 && <LiquidityStats accounts={accounts} />}
      {accounts.length === 0 && <PanelEmpty title="No liquidity accounts" detail="Add one for each prefunded payout partner." />}
      {selected && (
        <div className="grid items-start gap-4 @4xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
          <div className="flex min-w-0 flex-col gap-4">
              <CapacityList accounts={accounts} selectedId={selected.id} onSelect={(account) => setSelectedId(account.id)} />
            <TopUpList account={selected} />
          </div>
          <AccountDetail key={selected.id} account={selected} onEditBuffer={() => setEditingBuffer(true)} />
        </div>
      )}
      {selected?.latestBalance && isEditingBuffer && <BufferDialog account={selected} onSave={saveBuffer} onClose={() => setEditingBuffer(false)} />}
    </div>
  );
}

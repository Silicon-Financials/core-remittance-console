"use client";

import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { SAMPLE_CORRIDORS } from "@/features/corridor/corridor.sample";
import { canEditLimits, capsByCurrency } from "@/features/currency-limit/currency-limit.rules";
import { SAMPLE_LIMITS } from "@/features/currency-limit/currency-limit.sample";
import type { CurrencyCap } from "@/features/currency-limit/currency-limit.types";
import { toast } from "@/lib/toast";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { LimitDialog } from "./limit-dialog";
import { LimitRow } from "./limit-row";

export function CurrencyLimitsView() {
  const [editing, setEditing] = useState<CurrencyCap | null>(null);
  const { role } = useBureau();
  const canEdit = canEditLimits(role);
  const caps = capsByCurrency(SAMPLE_CORRIDORS, SAMPLE_LIMITS);

  const save = () => {
    toast("Sample data: nothing was sent");
    setEditing(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Currency Limits" description="The most one customer can send in each currency, over any 24 hours and any 30 days." />
      <Card className="@container/limits gap-0 overflow-hidden py-0">
        <div className="border-b px-5 py-3.5">
          <h2 className="text-base font-medium">Per customer, by send currency</h2>
        </div>
        {caps.length === 0 && <PanelEmpty title="No currencies yet" detail="Add a corridor first; its send currency shows up here." />}
        <ul className="divide-y">
          {caps.map((cap) => (
            <li key={cap.currency}><LimitRow cap={cap} onOpen={canEdit ? setEditing : undefined} /></li>
          ))}
        </ul>
      </Card>
      {editing && <LimitDialog key={editing.currency} cap={editing} onSave={save} onClose={() => setEditing(null)} />}
    </div>
  );
}

"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { FilterChips } from "@/components/filter-chips";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { canRecordPayment } from "@/features/settlement/settlement.rules";
import { SAMPLE_DUE_DAYS, SAMPLE_OBLIGATIONS, SAMPLE_PAYMENTS, SAMPLE_POSITIONS, SAMPLE_SETTLEMENT_NOW, SAMPLE_SKIPPED } from "@/features/settlement/settlement.sample";
import { toast } from "@/lib/toast";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { DueCalendar } from "./due-calendar";
import { ObligationTable } from "./obligation-table";
import { PaymentTable } from "./payment-table";
import { PositionCards } from "./position-cards";
import { RecordPaymentDialog } from "./record-payment-dialog";
import { SkippedList } from "./skipped-list";

type ObligationFilter = "OPEN" | "SETTLED";
const OBLIGATION_FILTERS: Record<ObligationFilter, { label: string; dot: string }> = {
  OPEN: { label: "Outstanding", dot: "bg-amber-500" },
  SETTLED: { label: "Settled", dot: "bg-emerald-600" },
};

export function SettlementView() {
  const { role } = useBureau();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [filter, setFilter] = useState<ObligationFilter | null>("OPEN");
  const [isRecording, setRecording] = useState(false);

  // A selected position narrows both lists to that partner, side and currency.
  const inSelection = (connectionId: string, side: string, currency: string) =>
    selectedKey === null || selectedKey === `${connectionId}-${side}-${currency}`;
  const obligations = SAMPLE_OBLIGATIONS.filter((obligation) => {
    if (!inSelection(obligation.connection.id, obligation.side, obligation.currency)) return false;
    const isSettled = obligation.outstandingMinor === "0";
    if (filter === "OPEN") return !isSettled;
    if (filter === "SETTLED") return isSettled;
    return true;
  }).sort((a, b) => Date.parse(a.dueOn) - Date.parse(b.dueOn));
  const payments = SAMPLE_PAYMENTS.filter((payment) => inSelection(payment.connection.id, payment.side, payment.currency));
  const overdueCount = SAMPLE_OBLIGATIONS.filter((obligation) => obligation.outstandingMinor !== "0" && Date.parse(obligation.dueOn) < SAMPLE_SETTLEMENT_NOW).length;

  const saveSettlement = () => {
    toast("Sample data: nothing was sent");
    setRecording(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Settlement" description="What partners owe you and what you owe them, until the money moves." />
        {canRecordPayment(role) && <Button onClick={() => setRecording(true)}><PlusIcon />Record settlement</Button>}
      </div>
      <PositionCards positions={SAMPLE_POSITIONS} selectedKey={selectedKey} onSelect={setSelectedKey} />
      <DueCalendar days={SAMPLE_DUE_DAYS} overdueCount={overdueCount} />
      <Card className="gap-0 py-0">
        <Tabs defaultValue="obligations" className="gap-0">
          <TabsList variant="line" className="h-12! w-full justify-start border-b px-4">
            <TabsTrigger value="obligations" className="flex-none px-2">Items owed</TabsTrigger>
            <TabsTrigger value="payments" className="flex-none px-2">Payments</TabsTrigger>
            <TabsTrigger value="skipped" className="flex-none px-2">
              Not tracked {SAMPLE_SKIPPED.length > 0 && <span className="rounded-full bg-warning px-1.5 text-[11px] text-warning-foreground">{SAMPLE_SKIPPED.length}</span>}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="obligations">
            <div className="no-scrollbar overflow-x-auto border-b px-4 py-2.5">
              <FilterChips label="Filter by settlement" value={filter} options={OBLIGATION_FILTERS} onChange={setFilter} />
            </div>
            <ObligationTable obligations={obligations} />
          </TabsContent>
          <TabsContent value="payments"><PaymentTable payments={payments} /></TabsContent>
          <TabsContent value="skipped"><SkippedList items={SAMPLE_SKIPPED} /></TabsContent>
        </Tabs>
      </Card>
      {isRecording && <RecordPaymentDialog positions={SAMPLE_POSITIONS} initialKey={selectedKey} onSave={saveSettlement} onClose={() => setRecording(false)} />}
    </div>
  );
}

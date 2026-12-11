"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDueDays, useSettlementPositions } from "@/features/settlement/settlement.hooks";
import { canRecordPayment } from "@/features/settlement/settlement.rules";
import type { SettlementScope } from "@/features/settlement/settlement.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { DueCalendar } from "./due-calendar";
import { PositionCards, positionKey } from "./position-cards";
import { RecordPaymentDialog } from "./record-payment-dialog";
import { SettlementLists } from "./settlement-lists";

export function SettlementView() {
  const { role } = useBureau();
  const positions = useSettlementPositions();
  const dueDays = useDueDays();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isRecording, setRecording] = useState(false);

  const allPositions = positions.data ?? [];
  // A selected position narrows both lists, on the server, to that partner, side and currency.
  const selected = allPositions.find((position) => positionKey(position) === selectedKey);
  let scope: SettlementScope = { connectionId: null, side: null, currency: null };
  if (selected) scope = { connectionId: selected.connection.id, side: selected.side, currency: selected.currency };
  const mockPositions = allPositions.filter((position) => position.isMock);
  const canRecord = canRecordPayment(role) && mockPositions.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Settlement" description="What partners owe you and what you owe them, until the money moves." />
        {canRecord && <Button onClick={() => setRecording(true)}><PlusIcon />Record settlement</Button>}
      </div>
      <ListStatus isPending={positions.isPending} isError={positions.isError} what="settlement positions" onRetry={() => positions.refetch()} />
      {positions.data && allPositions.length === 0 && (
        <Card className="py-0"><PanelEmpty title="Nothing to settle yet" detail="Positions appear once a partner's result records what is owed." /></Card>
      )}
      {allPositions.length > 0 && <PositionCards positions={allPositions} selectedKey={selectedKey} onSelect={setSelectedKey} />}
      {dueDays.data && <DueCalendar days={dueDays.data.days} overdueCount={dueDays.data.overdueCount} />}
      <SettlementLists scope={scope} />
      {isRecording && <RecordPaymentDialog positions={mockPositions} initialKey={selectedKey} onClose={() => setRecording(false)} />}
    </div>
  );
}

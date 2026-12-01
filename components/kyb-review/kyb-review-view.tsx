"use client";

import { useState } from "react";

import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { QUEUE_TABS } from "@/features/kyb/kyb.review";
import { SAMPLE_KYB_FILES, SAMPLE_KYB_QUEUE } from "@/features/kyb/kyb.review.sample";
import type { KybDecision, KybQueueItem } from "@/features/kyb/kyb.types";
import { matchesSearch } from "@/lib/search";
import { toast } from "@/lib/toast";
import { KybDecisionDialog } from "./kyb-decision-dialog";
import { KybFilePane } from "./kyb-file-pane";
import { KybQueue } from "./kyb-queue";

const TAB_OPTIONS = QUEUE_TABS.map((tab) => {
  const count = SAMPLE_KYB_QUEUE.filter((item) => item.status === tab.value).length;
  return { value: tab.value, label: `${tab.label} ${count}` };
});

export function KybReviewView() {
  const [status, setStatus] = useState<KybQueueItem["status"]>("PENDING_REVIEW");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<KybDecision | null>(null);

  // Oldest first, as the API pages it, so the longest wait is reviewed first.
  const items = SAMPLE_KYB_QUEUE
    .filter((item) => item.status === status && matchesSearch(search, [item.tenantName, item.legalName ?? ""]))
    .sort((a, b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt));
  const selected = items.find((item) => item.tenantId === selectedId) ?? items[0];
  const file = selected ? SAMPLE_KYB_FILES[selected.tenantId] : undefined;

  const changeStatus = (next: KybQueueItem["status"]) => {
    setStatus(next);
    setSelectedId(null);
  };

  const finish = () => {
    toast("Sample data: nothing was sent");
    setDecision(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="KYB Review" description="Check each bureau’s business details and documents before it can go live." />
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 py-1">
        <Segmented label="Queue" value={status} options={TAB_OPTIONS} onChange={changeStatus} />
      </div>
      <Card className="@container/desk gap-0 overflow-hidden py-0">
        <div className="grid @4xl/desk:min-h-[620px] @4xl/desk:grid-cols-[300px_minmax(0,1fr)]">
          <KybQueue items={items} selectedId={selected?.tenantId ?? null} search={search} onSearchChange={setSearch} onSelect={(item) => setSelectedId(item.tenantId)} />
          {selected && file && <KybFilePane key={selected.tenantId} item={selected} file={file} onDecide={setDecision} />}
          {!(selected && file) && <PanelEmpty title="Queue is clear" detail="Bureaus appear here when they send their verification, oldest first." />}
        </div>
      </Card>
      {selected && decision && <KybDecisionDialog decision={decision} bureauName={selected.tenantName} onConfirm={finish} onClose={() => setDecision(null)} />}
    </div>
  );
}

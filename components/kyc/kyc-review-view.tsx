"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { KycReviewIcon } from "@/components/icons/operations-icons";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { KYC_DECISIONS } from "@/features/kyc/kyc.actions";
import { QUEUE_STATUS } from "@/features/kyc/kyc.labels";
import { SAMPLE_KYC_QUEUE, SAMPLE_KYC_SUMMARY, sampleKycFile } from "@/features/kyc/kyc.sample";
import type { KycDecision, QueueStatus } from "@/features/kyc/kyc.types";
import { matchesSearch } from "@/lib/search";
import { toast } from "@/lib/toast";
import { KycFilePane } from "./kyc-file-pane";
import { KycQueue } from "./kyc-queue";
import { KycStats } from "./kyc-stats";

const STATUS_OPTIONS = (Object.keys(QUEUE_STATUS) as QueueStatus[]).map((status) => {
  const count = SAMPLE_KYC_QUEUE.filter((item) => item.status === status).length;
  return { value: status, label: `${QUEUE_STATUS[status]} ${count}` };
});

export function KycReviewView() {
  const [status, setStatus] = useState<QueueStatus>("PENDING_REVIEW");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<KycDecision | null>(null);

  // Oldest first, matching the API, so the longest wait is reviewed first.
  const items = SAMPLE_KYC_QUEUE.filter((item) => item.status === status && matchesSearch(search, [item.legalName]));
  const selected = items.find((item) => item.customerId === selectedId) ?? items[0];
  const file = selected ? sampleKycFile(selected) : null;

  const changeStatus = (next: QueueStatus) => {
    setStatus(next);
    setSelectedId(null);
  };

  const finishDecision = () => {
    toast("Sample data: nothing was sent");
    setDecision(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="KYC Review" description="Check each customer's identity before they can send." />
      <KycStats summary={SAMPLE_KYC_SUMMARY} />
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 py-1">
        <Segmented label="Queue" value={status} options={STATUS_OPTIONS} onChange={changeStatus} />
      </div>
      <Card className="@container/desk gap-0 overflow-hidden py-0">
        <div className="grid @4xl/desk:min-h-[620px] @4xl/desk:grid-cols-[300px_minmax(0,1fr)]">
          <KycQueue items={items} selectedId={selected?.customerId ?? null} search={search} onSearchChange={setSearch} onSelect={(item) => setSelectedId(item.customerId)} />
          {file ? <KycFilePane key={file.customerId} file={file} onDecide={setDecision} /> : <PanelEmpty title="Queue is clear" detail="New submissions appear here, oldest first." />}
        </div>
      </Card>
      {file && decision && (
        <ConfirmDialog
          {...KYC_DECISIONS[decision]}
          icon={KycReviewIcon}
          summary={<>{file.legalName}<span className="text-muted-foreground"> · {file.email}</span></>}
          onConfirm={finishDecision}
          onClose={() => setDecision(null)}
        />
      )}
    </div>
  );
}

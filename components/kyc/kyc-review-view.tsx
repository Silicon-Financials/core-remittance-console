"use client";

import { useState } from "react";
import { isAxiosError } from "axios";

import { ListStatus } from "@/components/list-status";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useDecideKyc, useKycFile, useKycQueue } from "@/features/kyc/kyc.hooks";
import { QUEUE_STATUS } from "@/features/kyc/kyc.labels";
import type { KycDecision, KycDecisionInput, QueueStatus } from "@/features/kyc/kyc.types";
import { KycDecisionDialog } from "./kyc-decision-dialog";
import { KycFilePane } from "./kyc-file-pane";
import { KycQueue } from "./kyc-queue";

const STATUS_OPTIONS = (Object.keys(QUEUE_STATUS) as QueueStatus[]).map((status) => ({ value: status, label: QUEUE_STATUS[status] }));
const CONFLICT = 409;

export function KycReviewView() {
  // Read once: ages are "as of opening the page", which is all a queue needs.
  const [now] = useState(() => Date.now());
  const [status, setStatus] = useState<QueueStatus>("PENDING_REVIEW");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<KycDecision | null>(null);
  const queue = useKycQueue(status);
  const decideKyc = useDecideKyc();

  // Oldest first, matching the API, so the longest wait is reviewed first.
  const items = queue.data ? queue.data.pages.flatMap((page) => page.data) : [];
  // A decided file leaves the tab, so the selection falls to the next one waiting.
  const selected = items.find((item) => item.customerId === selectedId) ?? items[0];
  const selectedCustomerId = selected ? selected.customerId : null;
  const file = useKycFile(selectedCustomerId);

  const changeStatus = (next: QueueStatus) => {
    setStatus(next);
    setSelectedId(null);
  };

  // The dialog stays open on a network failure, so the message isn't lost; a stale file closes it.
  const decide = (input: KycDecisionInput) => {
    if (!selectedCustomerId) return;
    decideKyc.mutate(
      { customerId: selectedCustomerId, input },
      {
        onSuccess: () => setDecision(null),
        onError: (error) => {
          if (isAxiosError(error) && error.response?.status === CONFLICT) setDecision(null);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="KYC Review" description="Check each customer's identity before they can send." />
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 py-1">
        <Segmented label="Queue" value={status} options={STATUS_OPTIONS} onChange={changeStatus} />
      </div>
      <Card className="@container/desk gap-0 overflow-hidden py-0">
        {!queue.data && <ListStatus isPending={queue.isPending} isError={queue.isError} what="the review queue" onRetry={() => queue.refetch()} />}
        {queue.data && (
          <div className="grid @4xl/desk:min-h-[620px] @4xl/desk:grid-cols-[300px_minmax(0,1fr)]">
            <KycQueue
              items={items}
              selectedId={selectedCustomerId}
              now={now}
              hasMore={queue.hasNextPage}
              isLoadingMore={queue.isFetchingNextPage}
              onLoadMore={() => queue.fetchNextPage()}
              onSelect={(item) => setSelectedId(item.customerId)}
            />
            {!selected && <PanelEmpty title="Queue is clear" detail="New submissions appear here, oldest first." />}
            {selected && file.isPending && <Skeleton className="m-5 h-96 rounded-xl" />}
            {selected && file.isError && <ListStatus isPending={false} isError what="this file" onRetry={() => file.refetch()} />}
            {selected && file.data && <KycFilePane key={file.data.customer.id} file={file.data} now={now} onDecide={setDecision} />}
          </div>
        )}
      </Card>
      {file.data && decision && (
        <KycDecisionDialog
          decision={decision}
          summary={<>{file.data.customer.legalName ?? "No name given"}<span className="text-muted-foreground"> · {file.data.customer.user.email}</span></>}
          isSaving={decideKyc.isPending}
          onConfirm={decide}
          onClose={() => setDecision(null)}
        />
      )}
    </div>
  );
}

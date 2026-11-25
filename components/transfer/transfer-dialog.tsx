"use client";

import { useState } from "react";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { ReasonDialog } from "@/components/reason-dialog";
import { RecordDialog } from "@/components/record-dialog";
import { RecordSummary } from "@/components/record-summary";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { canCancelTransfer, canRetryPayout } from "@/features/transfer/transfer.rules";
import { sampleTransferDetail } from "@/features/transfer/transfer.sample";
import type { TransferRow } from "@/features/transfer/transfer.types";
import { formatMinor } from "@/lib/money";
import { toast } from "@/lib/toast";
import { TransferFacts } from "./transfer-facts";
import { TransferOperations } from "./transfer-operations";
import { TransferTimeline } from "./transfer-timeline";

type TransferAction = "cancel" | "retry";

const ACTION_COPY: Record<TransferAction, { title: string; description: string; submitLabel: string }> = {
  cancel: { title: "Cancel this transfer", description: "The customer can no longer fund it. This cannot be undone.", submitLabel: "Cancel transfer" },
  retry: { title: "Retry the payout", description: "Sends a new payout to the same beneficiary.", submitLabel: "Retry payout" },
};

interface TransferDialogProps {
  row: TransferRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function TransferDialog({ row, isOpen, onOpenChange }: TransferDialogProps) {
  const [action, setAction] = useState<TransferAction | null>(null);
  const transfer = sampleTransferDetail(row);
  const { quote, beneficiary, customer } = transfer;
  const { role } = SAMPLE_SESSION.bureau;
  const canCancel = canCancelTransfer(transfer, role);
  const canRetry = canRetryPayout(transfer, role);

  const submitAction = () => {
    toast("Sample data: nothing was sent");
    setAction(null);
  };

  let footer = null;
  if (canCancel) footer = <Button variant="destructive" onClick={() => setAction("cancel")}>Cancel transfer</Button>;
  if (canRetry) footer = <Button onClick={() => setAction("retry")}>Retry payout</Button>;

  return (
    <RecordDialog
      title={`${customer.legalName} to ${beneficiary.fullName}`}
      reference={transfer.reference}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      footer={footer}
    >
      <div className="px-5 pb-5"><TransferFacts transfer={transfer} /></div>
      <Tabs defaultValue="timeline" className="gap-0">
        <TabsList variant="line" className="h-11! w-full justify-start border-y px-4">
          <TabsTrigger value="timeline" className="flex-none px-2">Timeline</TabsTrigger>
          <TabsTrigger value="operations" className="flex-none px-2">Partner operations</TabsTrigger>
        </TabsList>
        <TabsContent value="timeline" className="px-5 py-4"><TransferTimeline events={transfer.timeline} /></TabsContent>
        <TabsContent value="operations" className="px-5 py-4"><TransferOperations operations={transfer.operations} /></TabsContent>
      </Tabs>
      {action && (
        <ReasonDialog {...ACTION_COPY[action]} isDestructive={action === "cancel"} onSubmit={submitAction} onClose={() => setAction(null)}>
          <RecordSummary
            name={customer.legalName}
            detail={`to ${beneficiary.fullName}`}
            facts={[
              { label: "Beneficiary receives", value: `${formatMinor(quote.receiveAmountMinor, quote.receiveCurrency)} ${quote.receiveCurrency}` },
              { label: "Reference", value: transfer.reference },
            ]}
          />
        </ReasonDialog>
      )}
    </RecordDialog>
  );
}

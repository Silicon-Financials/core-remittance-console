"use client";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { canCancelTransfer, canRetryPayout } from "@/features/transfer/transfer.rules";
import { sampleTransferDetail } from "@/features/transfer/transfer.sample";
import type { TransferAction } from "@/features/transfer/transfer.actions";
import type { TransferRow } from "@/features/transfer/transfer.types";
import { TransferFacts } from "./transfer-facts";
import { TransferOperations } from "./transfer-operations";
import { TransferTimeline } from "./transfer-timeline";

interface TransferDialogProps {
  row: TransferRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAction: (action: TransferAction) => void;
}

export function TransferDialog({ row, isOpen, onOpenChange, onAction }: TransferDialogProps) {
  const transfer = sampleTransferDetail(row);
  const { beneficiary, customer } = transfer;
  const { role } = SAMPLE_SESSION.bureau;
  const canCancel = canCancelTransfer(transfer, role);
  const canRetry = canRetryPayout(transfer, role);

  let footer = null;
  if (canCancel) footer = <Button variant="destructive" onClick={() => onAction("cancel")}>Cancel transfer</Button>;
  if (canRetry) footer = <Button onClick={() => onAction("retry")}>Retry payout</Button>;

  return (
    <RecordDialog
      title={`${customer.legalName} to ${beneficiary.fullName}`}
      copy={{ label: "Reference", value: transfer.reference }}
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
    </RecordDialog>
  );
}

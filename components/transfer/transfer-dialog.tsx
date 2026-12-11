"use client";

import { ListStatus } from "@/components/list-status";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { customerName } from "@/features/customer/customer.labels";
import type { TransferAction } from "@/features/transfer/transfer.actions";
import { useTransfer } from "@/features/transfer/transfer.hooks";
import { canCancelTransfer, canReadLedger, canRetryPayout } from "@/features/transfer/transfer.rules";
import type { TransferRow } from "@/features/transfer/transfer.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { TransferFacts } from "./transfer-facts";
import { TransferLedger } from "./transfer-ledger";
import { TransferOperations } from "./transfer-operations";
import { TransferTimeline } from "./transfer-timeline";

interface TransferDialogProps {
  row: TransferRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAction: (action: TransferAction) => void;
}

// The title comes from the list row, so it shows at once; everything else waits for the detail.
export function TransferDialog({ row, isOpen, onOpenChange, onAction }: TransferDialogProps) {
  const { role } = useBureau();
  const detail = useTransfer(row.id, isOpen);
  const transfer = detail.data;

  let footer = null;
  if (transfer && canCancelTransfer(transfer, role)) {
    footer = <Button variant="destructive" onClick={() => onAction("cancel")}>Cancel transfer</Button>;
  }
  if (transfer && canRetryPayout(transfer, role)) {
    footer = <Button onClick={() => onAction("retry")}>Retry payout</Button>;
  }

  const showsLedger = transfer !== undefined && transfer.journals !== null && canReadLedger(role);

  return (
    <RecordDialog
      title={`${customerName(row.customer)} to ${row.beneficiaryName}`}
      copy={{ label: "Reference", value: row.reference }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      footer={footer}
    >
      {!transfer && <ListStatus isPending={detail.isPending} isError={detail.isError} what="this transfer" onRetry={() => detail.refetch()} />}
      {transfer && (
        <>
          <div className="px-5 pb-5"><TransferFacts transfer={transfer} /></div>
          <Tabs defaultValue="timeline" className="gap-0">
            <TabsList variant="line" className="h-11! w-full justify-start border-y px-4">
              <TabsTrigger value="timeline" className="flex-none px-2">Timeline</TabsTrigger>
              <TabsTrigger value="operations" className="flex-none px-2">Partner operations</TabsTrigger>
              {showsLedger && <TabsTrigger value="ledger" className="flex-none px-2">Ledger entries</TabsTrigger>}
            </TabsList>
            <TabsContent value="timeline" className="px-5 py-4"><TransferTimeline events={transfer.timeline} /></TabsContent>
            <TabsContent value="operations" className="px-5 py-4"><TransferOperations operations={transfer.operations} /></TabsContent>
            {showsLedger && <TabsContent value="ledger" className="px-5 py-4"><TransferLedger transfer={transfer} /></TabsContent>}
          </Tabs>
        </>
      )}
    </RecordDialog>
  );
}

"use client";

import { useState } from "react";
import { CopyIcon, XIcon } from "lucide-react";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { canCancelTransfer, canRetryPayout } from "@/features/transfer/transfer.rules";
import { sampleTransferDetail } from "@/features/transfer/transfer.sample";
import type { TransferRow } from "@/features/transfer/transfer.types";
import { toast } from "@/lib/toast";
import { ReasonDialog, type TransferAction } from "./reason-dialog";
import { TransferFacts } from "./transfer-facts";
import { TransferOperations } from "./transfer-operations";
import { TransferTimeline } from "./transfer-timeline";

interface TransferDialogProps {
  row: TransferRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function TransferDialog({ row, isOpen, onOpenChange }: TransferDialogProps) {
  const [action, setAction] = useState<TransferAction | null>(null);
  const transfer = sampleTransferDetail(row);
  const { role } = SAMPLE_SESSION.bureau;
  const canCancel = canCancelTransfer(transfer, role);
  const canRetry = canRetryPayout(transfer, role);

  const copyReference = async () => {
    await navigator.clipboard.writeText(transfer.reference);
    toast.success("Reference copied");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="flex max-h-[min(760px,calc(100svh-2rem))] flex-col gap-0 overflow-hidden p-0 after:pointer-events-none after:absolute after:inset-0 after:bg-black/50 after:opacity-0 after:transition-opacity data-nested-dialog-open:after:opacity-100 sm:max-w-[560px]">
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}><XIcon /></DialogClose>
          <Button variant="ghost" size="icon-sm" aria-label="Copy reference" className="text-muted-foreground" onClick={copyReference}>
            <CopyIcon />
          </Button>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto mask-b-from-[calc(100%-2rem)] pb-8">
          <div className="px-5 pt-5 pb-5">
            <DialogTitle className="text-xl leading-tight font-medium">
              {transfer.customer.legalName} to {transfer.beneficiary.fullName}
            </DialogTitle>
            <TransferFacts transfer={transfer} />
          </div>
          <Tabs defaultValue="timeline" className="gap-0">
            <TabsList variant="line" className="h-11! w-full justify-start border-y px-4">
              <TabsTrigger value="timeline" className="flex-none px-2">Timeline</TabsTrigger>
              <TabsTrigger value="operations" className="flex-none px-2">Partner operations</TabsTrigger>
            </TabsList>
            <TabsContent value="timeline" className="px-5 py-4"><TransferTimeline events={transfer.timeline} /></TabsContent>
            <TabsContent value="operations" className="px-5 py-4"><TransferOperations operations={transfer.operations} /></TabsContent>
          </Tabs>
        </div>

        {(canCancel || canRetry) && (
          <div className="flex shrink-0 justify-end gap-2 border-t px-4 py-3">
            {canCancel && <Button variant="destructive" onClick={() => setAction("cancel")}>Cancel transfer</Button>}
            {canRetry && <Button onClick={() => setAction("retry")}>Retry payout</Button>}
          </div>
        )}
        {action && <ReasonDialog action={action} transfer={transfer} onClose={() => setAction(null)} />}
      </DialogContent>
    </Dialog>
  );
}

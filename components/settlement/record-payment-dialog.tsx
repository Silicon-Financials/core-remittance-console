"use client";

import { Segmented } from "@/components/overview/segmented";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { SIDE } from "@/features/settlement/settlement.labels";
import { useRecordSettlement } from "@/features/settlement/settlement.hooks";
import type { SettlementPosition } from "@/features/settlement/settlement.types";
import { AllocationPreview } from "./allocation-preview";
import { ObligationPicker } from "./obligation-picker";
import { PaymentFields } from "./payment-fields";
import { PaymentResult } from "./payment-result";
import { type ApplyMode, useRecordPayment } from "./use-record-payment";

const MODES: { value: ApplyMode; label: string }[] = [
  { value: "OLDEST_DUE", label: "Oldest due first" },
  { value: "SPECIFIC", label: "Specific items" },
];

interface RecordPaymentDialogProps {
  /** Mock partners only: the API records nothing else. */
  positions: SettlementPosition[];
  initialKey: string | null;
  onClose: () => void;
}

export function RecordPaymentDialog({ positions, initialKey, onClose }: RecordPaymentDialogProps) {
  const form = useRecordPayment(positions, initialKey);
  const record = useRecordSettlement();
  const { body } = form;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_1fr_auto] gap-0 p-0 sm:max-w-lg md:max-w-4xl">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Record a settlement</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            For money that has already moved, as it shows on your bank or partner statement. Nothing is sent from here.
          </DialogDescription>
        </div>
        {record.data && <div className="no-scrollbar min-h-0 overflow-y-auto px-5 py-5"><PaymentResult result={record.data} /></div>}
        {/* Side by side from md: what moved on the left, where it goes on the right. */}
        {!record.data && <div className="no-scrollbar grid min-h-0 content-start gap-6 overflow-y-auto px-5 py-5 md:grid-cols-2 md:gap-8">
          <PaymentFields form={form} positions={positions} />
          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label>Apply to</Label>
              <Segmented label="Apply to" value={form.mode} options={MODES} onChange={form.setMode} />
              <p className="text-xs text-muted-foreground">
                {form.mode === "OLDEST_DUE" && "Items already due, oldest first. Items not yet due are left alone."}
                {form.mode === "SPECIFIC" && `Tick the transfers the statement names. Only ${SIDE[form.side].short.toLowerCase()} ${form.currency} items of this partner are listed.`}
              </p>
            </div>
            {form.mode === "SPECIFIC" && <ObligationPicker form={form} />}
            {form.preview && <AllocationPreview preview={form.preview} mode={form.mode} currency={form.currency} />}
          </div>
        </div>}
        <div className="flex gap-2 border-t px-5 py-3.5">
          {record.data && <Button className="flex-1" onClick={onClose}>Done</Button>}
          {!record.data && (
            <>
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button className="flex-1" disabled={body === null || record.isPending} onClick={() => body && record.mutate(body)}>
                {record.isPending ? "Recording…" : "Record settlement"}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
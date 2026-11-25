"use client";

import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { TransferDetail } from "@/features/transfer/transfer.types";
import { initialsOf } from "@/lib/initials";
import { formatMinor } from "@/lib/money";
import { toast } from "@/lib/toast";

export type TransferAction = "cancel" | "retry";

const COPY: Record<TransferAction, { title: string; description: string; submit: string }> = {
  cancel: { title: "Cancel this transfer", description: "The customer can no longer fund it. This cannot be undone.", submit: "Cancel transfer" },
  retry: { title: "Retry the payout", description: "Sends a new payout to the same beneficiary.", submit: "Retry payout" },
};

// Same limits as the API's reasonSchema.
const MIN_REASON = 5;
const MAX_REASON = 500;

interface ReasonDialogProps {
  action: TransferAction;
  transfer: TransferDetail;
  onClose: () => void;
}

export function ReasonDialog({ action, transfer, onClose }: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [hasTried, setTried] = useState(false);
  const copy = COPY[action];
  const isTooShort = reason.trim().length < MIN_REASON;
  const showError = hasTried && isTooShort;

  const submit = () => {
    setTried(true);
    if (isTooShort) return;
    toast("Sample data: nothing was sent");
    onClose();
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">{copy.description}</DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-4">
          <div className="rounded-xl border p-3.5 text-[13px]">
            <div className="flex items-center gap-3">
              <Avatar><AvatarFallback className="text-xs font-medium">{initialsOf(transfer.customer.legalName)}</AvatarFallback></Avatar>
              <div className="min-w-0 leading-tight">
                <p className="truncate font-medium">{transfer.customer.legalName}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">to {transfer.beneficiary.fullName}</p>
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-dashed pt-3">
              <div>
                <dt className="text-xs text-muted-foreground">Beneficiary receives</dt>
                <dd className="mt-0.5 tabular-nums">{formatMinor(transfer.quote.receiveAmountMinor, transfer.quote.receiveCurrency)} {transfer.quote.receiveCurrency}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Reference</dt>
                <dd className="mt-0.5 font-mono text-xs leading-5">{transfer.reference}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="transfer-reason">Reason</Label>
            <Textarea
              id="transfer-reason" rows={3} maxLength={MAX_REASON} value={reason} aria-invalid={showError} aria-describedby="transfer-reason-hint"
              onChange={(event) => setReason(event.target.value)}
            />
            <p id="transfer-reason-hint" className={`text-xs ${showError ? "text-destructive" : "text-muted-foreground"}`}>
              {showError ? `Give at least ${MIN_REASON} characters.` : "Kept in the audit log."}
            </p>
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Back</Button>
          <Button variant={action === "cancel" ? "destructive" : "default"} className="flex-1" onClick={submit}>{copy.submit}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

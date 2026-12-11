"use client";

import { useState } from "react";

import { ReasonPicker } from "@/components/reason-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useResolveExternally } from "@/features/reconciliation/reconciliation.hooks";
import type { ReconciliationCase } from "@/features/reconciliation/reconciliation.types";
import { formatMinor } from "@/lib/money";

const REASONS = ["Shortfall paid to the beneficiary directly", "Partner re-sent the missing amount"];
const MAX_REFERENCE = 120;

interface ResolveExternallyDialogProps {
  item: ReconciliationCase;
  onClose: () => void;
}

export function ResolveExternallyDialog({ item, onClose }: ResolveExternallyDialogProps) {
  const resolve = useResolveExternally();
  const [reason, setReason] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [hasReceived, setReceived] = useState(false);
  const [hasNoAdjustment, setNoAdjustment] = useState(false);

  const currency = item.detail.operationCurrency ?? "";
  // The rule that offers this dialog has already checked both amounts are present and the line is short.
  const shortfallMinor = BigInt(item.detail.operationAmountMinor ?? "0") - BigInt(item.detail.lineAmountMinor ?? "0");
  const trimmedReference = reference.trim();
  const isReady = reason !== null && trimmedReference.length > 0 && hasReceived && hasNoAdjustment;

  const save = () => {
    if (!isReady || reason === null) return;
    const body = { reason, correctionReference: trimmedReference, beneficiaryReceivedShortfall: true as const, noLedgerAdjustmentOutstanding: true as const };
    resolve.mutate({ caseId: item.id, body }, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Resolve externally</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            The partner paid {currency} {formatMinor(shortfallMinor.toString(), currency)} less than we sent. Use this once that shortfall reached the beneficiary outside INITIATE Remit. Nothing here moves money.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="correction-reference">Correction reference</Label>
            <Input id="correction-reference" value={reference} maxLength={MAX_REFERENCE} placeholder="e.g. the top-up or transfer reference" onChange={(event) => setReference(event.target.value)} />
          </div>
          <ReasonPicker reasons={REASONS} onChange={setReason} />
          <div className="flex flex-col gap-3 rounded-lg bg-muted/50 px-3 py-3 text-[13px]">
            <label className="flex items-start gap-2.5">
              <Checkbox checked={hasReceived} onCheckedChange={(checked) => setReceived(checked === true)} className="mt-0.5" />
              I confirm the beneficiary received the {currency} {formatMinor(shortfallMinor.toString(), currency)} shortfall.
            </label>
            <label className="flex items-start gap-2.5">
              <Checkbox checked={hasNoAdjustment} onCheckedChange={(checked) => setNoAdjustment(checked === true)} className="mt-0.5" />
              I confirm no ledger adjustment is still outstanding. If one is, leave this case open.
            </label>
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady || resolve.isPending} onClick={save}>Resolve case</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

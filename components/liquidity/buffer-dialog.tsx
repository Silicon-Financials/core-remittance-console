"use client";

import { useState } from "react";

import { ReasonPicker } from "@/components/reason-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { formatMinor } from "@/lib/money";

const REASONS = ["Higher payout volume expected", "Partner settlement delayed", "Volume back to normal"];

interface BufferDialogProps {
  account: LiquidityAccount;
  onSave: (bufferMinor: string, reason: string) => void;
  onClose: () => void;
}

export function BufferDialog({ account, onSave, onClose }: BufferDialogProps) {
  // Dalasi have two decimal places.
  const exponent = 2;
  const [amount, setAmount] = useState(String(Number(account.bufferMinor) / 10 ** exponent));
  const [reason, setReason] = useState<string | null>(null);

  const isAmountValid = /^\d+(\.\d{1,2})?$/.test(amount.trim());
  const newBufferMinor = isAmountValid ? String(Math.round(Number(amount) * 10 ** exponent)) : null;
  // Raising the buffer takes from what payouts can use; lowering it gives back.
  const availableAfter = newBufferMinor === null ? null : String(Number(account.availableMinor ?? 0) + Number(account.bufferMinor) - Number(newBufferMinor));
  const isReady = newBufferMinor !== null && newBufferMinor !== account.bufferMinor && reason !== null;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const save = () => {
    if (isReady && newBufferMinor !== null && reason !== null) onSave(newBufferMinor, reason);
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Safety buffer</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            Held back on {account.connection.label} so payouts never spend the last of the float.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="buffer-amount">Buffer</Label>
            <InputGroup className="h-10">
              <InputGroupInput id="buffer-amount" inputMode="decimal" value={amount} aria-invalid={!isAmountValid} className="tabular-nums" onChange={(event) => setAmount(event.target.value)} />
              <InputGroupAddon align="inline-end">{account.currency}</InputGroupAddon>
            </InputGroup>
            {availableAfter !== null && (
              <p className="text-xs text-muted-foreground tabular-nums">
                Available for payouts becomes <span className="text-foreground">{formatMinor(String(Math.max(Number(availableAfter), 0)), account.currency)} {account.currency}</span>
              </p>
            )}
          </div>
          <ReasonPicker reasons={REASONS} onChange={setReason} />
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady} onClick={save}>Save buffer</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

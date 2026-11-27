"use client";

import { useState } from "react";

import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SAMPLE_OBLIGATIONS } from "@/features/settlement/settlement.sample";
import type { SettlementPosition } from "@/features/settlement/settlement.types";
import { formatMinor } from "@/lib/money";
import { positionKey } from "./position-cards";

interface RecordPaymentDialogProps {
  positions: SettlementPosition[];
  initialKey: string | null;
  onSave: () => void;
  onClose: () => void;
}

const directionOf = (position: SettlementPosition) => (position.side === "RECEIVABLE" ? "received from" : "paid to");

export function RecordPaymentDialog({ positions, initialKey, onSave, onClose }: RecordPaymentDialogProps) {
  const [key, setKey] = useState(initialKey ?? positionKey(positions[0]));
  const [amount, setAmount] = useState("");
  const [valueDate, setValueDate] = useState("2026-11-27");
  const [reference, setReference] = useState("");
  const position = positions.find((candidate) => positionKey(candidate) === key) ?? positions[0];
  const items = Object.fromEntries(positions.map((candidate) => [positionKey(candidate), `${candidate.connection.label} · ${candidate.currency}, ${directionOf(candidate)}`]));

  const amountMinor = /^\d+(\.\d{1,2})?$/.test(amount.trim()) ? Math.round(Number(amount) * 100) : 0;
  // Settles the oldest due first, like the API; whatever is left stays unmatched.
  const due = SAMPLE_OBLIGATIONS.filter((obligation) => {
    if (obligation.outstandingMinor === "0") return false;
    return obligation.connection.id === position.connection.id && obligation.side === position.side && obligation.currency === position.currency;
  }).sort((a, b) => Date.parse(a.dueOn) - Date.parse(b.dueOn));
  let remaining = amountMinor;
  let settledCount = 0;
  for (const obligation of due) {
    if (remaining <= 0) break;
    remaining -= Number(obligation.outstandingMinor);
    settledCount += 1;
  }
  const unmatched = Math.max(remaining, 0);
  const isReady = amountMinor > 0 && reference.trim() !== "" && valueDate !== "";

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Record a settlement</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">Money that actually moved between you and a partner, from your bank statement.</DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <div className="flex flex-col gap-2">
            <Label id="settle-position">Partner</Label>
            <Select value={key} items={items} onValueChange={(next) => setKey(next ?? key)}>
              <SelectTrigger aria-labelledby="settle-position" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(items).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="settle-amount">Amount</Label>
              <InputGroup className="h-9">
                <InputGroupInput id="settle-amount" inputMode="decimal" placeholder="0.00" value={amount} className="tabular-nums" onChange={(event) => setAmount(event.target.value)} />
                <InputGroupAddon align="inline-end">{position.currency}</InputGroupAddon>
              </InputGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="settle-date">Value date</Label>
              <DatePicker id="settle-date" value={valueDate} onChange={setValueDate} />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="settle-reference">Partner reference</Label>
            <Input id="settle-reference" className="h-9 font-mono placeholder:font-sans" placeholder="As shown on the statement" value={reference} onChange={(event) => setReference(event.target.value)} />
            <p className="text-xs text-muted-foreground">A reference already recorded for this partner is refused, so nothing is counted twice.</p>
          </div>
          {amountMinor > 0 && (
            <div className="rounded-xl bg-muted/50 px-4 py-3 text-[13px]">
              <p>Settles <span className="font-medium tabular-nums">{settledCount}</span> {settledCount === 1 ? "item" : "items"}, oldest due first.</p>
              {unmatched > 0 && (
                <p className="mt-1 text-xs text-warning-foreground tabular-nums">{formatMinor(String(unmatched), position.currency)} {position.currency} is more than is owed and stays unmatched.</p>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady} onClick={onSave}>Record settlement</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

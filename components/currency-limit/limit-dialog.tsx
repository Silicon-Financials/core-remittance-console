"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { CURRENCY_NAME } from "@/features/currency-limit/currency-limit.labels";
import { corridorsAboveCap, limitProblem } from "@/features/currency-limit/currency-limit.rules";
import type { CurrencyCap } from "@/features/currency-limit/currency-limit.types";
import { formatMinor, minorToInput, parseMinor } from "@/lib/money";

interface LimitDialogProps {
  cap: CurrencyCap;
  onSave: () => void;
  onClose: () => void;
}

export function LimitDialog({ cap, onSave, onClose }: LimitDialogProps) {
  const { currency, limit, corridors } = cap;
  const saved24h = limit ? minorToInput(limit.max24hMinor, currency) : "";
  const saved30d = limit ? minorToInput(limit.max30dMinor, currency) : "";
  const [max24h, setMax24h] = useState(saved24h);
  const [max30d, setMax30d] = useState(saved30d);

  const max24hMinor = parseMinor(max24h, currency);
  const max30dMinor = parseMinor(max30d, currency);
  const problem = limitProblem(max24hMinor, max30dMinor);
  const blocked = max24hMinor === null ? [] : corridorsAboveCap(corridors, max24hMinor);
  const isChanged = max24h !== saved24h || max30d !== saved30d;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{CURRENCY_NAME[currency] ?? currency} caps</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            The most one customer can send in {currency}, counted across every corridor that sends in it.
            {!limit && ` Until these are set, no one can be quoted in ${currency}.`}
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="limit-24h">Any 24 hours</Label>
              <InputGroup className="h-9">
                <InputGroupInput id="limit-24h" inputMode="decimal" placeholder="2000.00" value={max24h} className="tabular-nums" onChange={(event) => setMax24h(event.target.value)} />
                <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
              </InputGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="limit-30d">Any 30 days</Label>
              <InputGroup className="h-9">
                <InputGroupInput id="limit-30d" inputMode="decimal" placeholder="10000.00" value={max30d} className="tabular-nums" onChange={(event) => setMax30d(event.target.value)} />
                <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
              </InputGroup>
            </div>
          </div>
          {problem && (max24h !== "" || max30d !== "") && <p className="text-xs text-destructive">{problem}</p>}
          {blocked.length > 0 && (
            <ul className="flex flex-col gap-1 rounded-lg bg-warning px-3 py-2 text-xs text-warning-foreground">
              {blocked.map((corridor) => (
                <li key={corridor.id}>
                  {COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry} allows {formatMinor(corridor.maxSendMinor, currency)} per transfer, but quotes stop at this 24-hour cap.
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">Windows roll from each transfer’s time. Cancelled and failed transfers don’t count; held payouts do.</p>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null || !isChanged} onClick={onSave}>{limit ? "Save caps" : "Set caps"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { QUOTE_TTL_OPTIONS } from "@/features/corridor/corridor.labels";
import { ORIGIN_CURRENCY } from "@/features/corridor/corridor.rules";
import type { NewCorridorInput } from "@/features/corridor/corridor.types";
import { parseMinor } from "@/lib/money";
import { CountryFlag } from "./country-flag";

const ORIGINS = Object.fromEntries(Object.keys(ORIGIN_CURRENCY).map((country) => [country, COUNTRY_NAME[country] ?? country]));
const CURRENCIES: Record<string, string> = { GBP: "GBP", EUR: "EUR", USD: "USD", SEK: "SEK" };

interface NewCorridorDialogProps {
  isSaving: boolean;
  onSave: (input: NewCorridorInput) => void;
  onClose: () => void;
}

export function NewCorridorDialog({ isSaving, onSave, onClose }: NewCorridorDialogProps) {
  const [origin, setOrigin] = useState("GB");
  const [currency, setCurrency] = useState(ORIGIN_CURRENCY.GB);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [ttl, setTtl] = useState("900");

  const minMinor = parseMinor(min, currency);
  const maxMinor = parseMinor(max, currency);
  // A corridor that already exists is refused by the API; only one page of them is loaded here.
  let problem: string | null = null;
  if (minMinor !== null && minMinor === BigInt(0)) problem = "The smallest transfer must be more than zero.";
  else if (minMinor !== null && maxMinor !== null && minMinor > maxMinor) problem = "The smallest transfer can't be more than the largest.";
  const isReady = problem === null && minMinor !== null && maxMinor !== null;

  const save = () => {
    if (minMinor === null || maxMinor === null) return;
    onSave({
      originCountry: origin,
      sendCurrency: currency,
      minSendMinor: minMinor.toString(),
      maxSendMinor: maxMinor.toString(),
      quoteTtlSeconds: Number(ttl),
    });
  };

  const changeOrigin = (next: string) => {
    setOrigin(next);
    setCurrency(ORIGIN_CURRENCY[next]);
  };
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>New corridor</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">A country you take money from, paid out in The Gambia in dalasi. It starts with quoting off.</DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <div className="flex flex-col gap-2">
              <Label id="new-origin">Sent from</Label>
              <Select value={origin} items={ORIGINS} onValueChange={(next) => next && changeOrigin(next)}>
                <SelectTrigger aria-labelledby="new-origin" className="w-full"><CountryFlag country={origin} className="size-4" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(ORIGINS).map(([code, name]) => (
                    <SelectItem key={code} value={code}><CountryFlag country={code} className="size-4" />{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label id="new-currency">In</Label>
              <Select value={currency} items={CURRENCIES} onValueChange={(next) => next && setCurrency(next)}>
                <SelectTrigger aria-labelledby="new-currency" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.keys(CURRENCIES).map((code) => <SelectItem key={code} value={code}>{code}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-[13px]">
            <CountryFlag country="GM" className="size-4" />Paid out in The Gambia, in GMD
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-min">Smallest transfer</Label>
              <InputGroup className="h-9">
                <InputGroupInput id="new-min" inputMode="decimal" placeholder="10.00" value={min} className="tabular-nums" onChange={(event) => setMin(event.target.value)} />
                <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
              </InputGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="new-max">Largest transfer</Label>
              <InputGroup className="h-9">
                <InputGroupInput id="new-max" inputMode="decimal" placeholder="5000.00" value={max} className="tabular-nums" onChange={(event) => setMax(event.target.value)} />
                <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
              </InputGroup>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label id="new-ttl">A quote holds for</Label>
            <Select value={ttl} items={QUOTE_TTL_OPTIONS} onValueChange={(next) => next && setTtl(next)}>
              <SelectTrigger aria-labelledby="new-ttl" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(QUOTE_TTL_OPTIONS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {problem && <p className="text-xs text-destructive">{problem}</p>}
          <p className="text-xs text-muted-foreground">Country and currency can’t be changed later.</p>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady || isSaving} onClick={save}>{isSaving ? "Adding…" : "Add corridor"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

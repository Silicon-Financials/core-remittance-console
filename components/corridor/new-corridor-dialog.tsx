"use client";

import { useState } from "react";

import { Segmented } from "@/components/overview/segmented";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { DIRECTION, QUOTE_TTL_OPTIONS } from "@/features/corridor/corridor.labels";
import { COUNTRY_CURRENCY, HOME } from "@/features/corridor/corridor.rules";
import type { CorridorDirection, NewCorridorInput } from "@/features/corridor/corridor.types";
import { parseMinor } from "@/lib/money";
import { CountryFlag } from "./country-flag";
import { LimitFields } from "./limit-fields";

const COUNTRIES = Object.fromEntries(Object.keys(COUNTRY_CURRENCY).map((country) => [country, COUNTRY_NAME[country] ?? country]));
const CURRENCIES: Record<string, string> = { GBP: "GBP", EUR: "EUR", USD: "USD", SEK: "SEK", XOF: "XOF" };
const DIRECTIONS: { value: CorridorDirection; label: string }[] = [
  { value: "INBOUND", label: DIRECTION.INBOUND },
  { value: "OUTBOUND", label: DIRECTION.OUTBOUND },
];

interface NewCorridorDialogProps {
  isSaving: boolean;
  onSave: (input: NewCorridorInput) => void;
  onClose: () => void;
}

export function NewCorridorDialog({ isSaving, onSave, onClose }: NewCorridorDialogProps) {
  const [direction, setDirection] = useState<CorridorDirection>("INBOUND");
  // The country and currency at the other end from The Gambia.
  const [country, setCountry] = useState("GB");
  const [currency, setCurrency] = useState(COUNTRY_CURRENCY.GB);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [ttl, setTtl] = useState("900");

  // Limits are always in the currency the customer sends.
  const isInbound = direction === "INBOUND";
  const sendCurrency = isInbound ? currency : HOME.currency;
  const minMinor = parseMinor(min, sendCurrency);
  const maxMinor = parseMinor(max, sendCurrency);
  // A corridor that already exists is refused by the API; only one page of them is loaded here.
  let problem: string | null = null;
  if (minMinor !== null && minMinor === BigInt(0)) problem = "The smallest transfer must be more than zero.";
  else if (minMinor !== null && maxMinor !== null && minMinor > maxMinor) problem = "The smallest transfer can't be more than the largest.";
  const isReady = problem === null && minMinor !== null && maxMinor !== null;

  const save = () => {
    if (minMinor === null || maxMinor === null) return;
    const input: NewCorridorInput = {
      direction,
      originCountry: country,
      destinationCountry: HOME.country,
      sendCurrency: currency,
      receiveCurrency: HOME.currency,
      minSendMinor: minMinor.toString(),
      maxSendMinor: maxMinor.toString(),
      quoteTtlSeconds: Number(ttl),
    };
    // Outbound swaps the ends: The Gambia sends, the chosen country receives.
    if (!isInbound) {
      input.originCountry = HOME.country;
      input.destinationCountry = country;
      input.sendCurrency = HOME.currency;
      input.receiveCurrency = currency;
    }
    onSave(input);
  };

  const changeCountry = (next: string) => {
    setCountry(next);
    setCurrency(COUNTRY_CURRENCY[next]);
  };
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>New corridor</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">Money coming into The Gambia, or going out from it. Customers can use it once a route is on and a price is active.</DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-5">
          <Segmented label="Direction" value={direction} options={DIRECTIONS} onChange={setDirection} />
          <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
            <div className="flex flex-col gap-2">
              <Label id="new-country">{isInbound ? "Sent from" : "Sent to"}</Label>
              <Select value={country} items={COUNTRIES} onValueChange={(next) => next && changeCountry(next)}>
                <SelectTrigger aria-labelledby="new-country" className="w-full"><CountryFlag country={country} className="size-4" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(COUNTRIES).map(([code, name]) => (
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
            <CountryFlag country={HOME.country} className="size-4" />
            {isInbound ? "Paid out in The Gambia, in GMD" : "Sent from The Gambia, in GMD"}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <LimitFields idPrefix="new" currency={sendCurrency} min={min} max={max} onMinChange={setMin} onMaxChange={setMax} />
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
          <p className="text-xs text-muted-foreground">Direction, country and currency can’t be changed later.</p>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady || isSaving} onClick={save}>{isSaving ? "Adding…" : "Add corridor"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

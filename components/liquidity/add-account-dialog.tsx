"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCorridors } from "@/features/corridor/corridor.hooks";
import { useCreateLiquidityAccount } from "@/features/liquidity/liquidity.hooks";
import { usePartnerOptions } from "@/features/partner/partner.hooks";
import { parseMinor } from "@/lib/money";

// A bureau runs a handful of corridors; one capped page lists every payout currency.
const CORRIDOR_LIMIT = 100;

export function AddAccountDialog({ onClose }: { onClose: () => void }) {
  const partnerOptions = usePartnerOptions();
  const corridors = useCorridors({ page: 1, limit: CORRIDOR_LIMIT });
  const create = useCreateLiquidityAccount();
  const [chosenPartnerId, setPartnerId] = useState<string | null>(null);
  const [chosenCurrency, setCurrency] = useState<string | null>(null);
  const [buffer, setBuffer] = useState("0");

  // The API refuses a partner whose payouts are not funded in advance, so only those are offered.
  const partners = (partnerOptions.data?.pages.flatMap((page) => page.data) ?? []).filter((partner) => partner.payoutPrefunded);
  const partnerItems = Object.fromEntries(partners.map((partner) => [partner.id, partner.label]));
  const currencies = [...new Set((corridors.data?.data ?? []).map((corridor) => corridor.receiveCurrency))].sort();
  const currencyItems = Object.fromEntries(currencies.map((currency) => [currency, currency]));
  const partnerId = chosenPartnerId ?? partners[0]?.id ?? null;
  const currency = chosenCurrency ?? currencies[0] ?? null;
  let bufferMinor: bigint | null = null;
  if (currency !== null) bufferMinor = parseMinor(buffer, currency);
  const isReady = partnerId !== null && currency !== null && bufferMinor !== null;
  const hasNoPartners = partnerOptions.isSuccess && !partnerOptions.hasNextPage && partners.length === 0;

  const save = () => {
    if (partnerId === null || currency === null || bufferMinor === null) return;
    create.mutate({ connectionId: partnerId, currency, bufferMinor: bufferMinor.toString() }, { onSuccess: onClose });
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Add balance account</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">The balance you top up with a partner for payouts in one currency.</DialogDescription>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          {hasNoPartners && (
            <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
              No partner funds payouts in advance yet. Choose Fund in advance on the partner first.
            </p>
          )}
          <div className="flex flex-col gap-2">
            <Label id="account-partner">Partner</Label>
            <Select value={partnerId ?? ""} items={partnerItems} onValueChange={(next) => next && setPartnerId(next)}>
              <SelectTrigger aria-labelledby="account-partner" className="w-full"><SelectValue placeholder="Choose a partner" /></SelectTrigger>
              <SelectContent>
                {partners.map((partner) => <SelectItem key={partner.id} value={partner.id}>{partner.label}</SelectItem>)}
              </SelectContent>
            </Select>
            {partnerOptions.hasNextPage && (
              <Button variant="ghost" size="sm" className="self-start" disabled={partnerOptions.isFetchingNextPage} onClick={() => partnerOptions.fetchNextPage()}>
                Load more partners
              </Button>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Label id="account-currency">Payout currency</Label>
            <Select value={currency ?? ""} items={currencyItems} onValueChange={(next) => next && setCurrency(next)}>
              <SelectTrigger aria-labelledby="account-currency" className="w-full"><SelectValue placeholder="Choose a currency" /></SelectTrigger>
              <SelectContent>
                {currencies.map((code) => <SelectItem key={code} value={code}>{code}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="account-buffer">Safety buffer</Label>
            <InputGroup className="h-10">
              <InputGroupInput id="account-buffer" inputMode="decimal" value={buffer} aria-invalid={bufferMinor === null} className="tabular-nums" onChange={(event) => setBuffer(event.target.value)} />
              <InputGroupAddon align="inline-end">{currency ?? ""}</InputGroupAddon>
            </InputGroup>
            <p className="text-xs text-muted-foreground">Held back so payouts never spend the last of the balance. You can change it later.</p>
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!isReady || create.isPending} onClick={save}>Add account</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { SAMPLE_COLLECTION_PARTNERS, SAMPLE_PAYOUT_PARTNERS } from "@/features/corridor/corridor.sample";
import type { CorridorRoute, FundingMethod, PayoutMethod } from "@/features/corridor/corridor.types";

const COLLECTION_ITEMS = Object.fromEntries(SAMPLE_COLLECTION_PARTNERS.map((partner) => [partner.id, partner.label]));
const PAYOUT_ITEMS = Object.fromEntries(SAMPLE_PAYOUT_PARTNERS.map((partner) => [partner.id, partner.label]));

interface RouteFormProps {
  routes: CorridorRoute[];
  onAdd: () => void;
  onCancel: () => void;
}

/** A new route starts off; turning it on is where both partners are checked. */
export function RouteForm({ routes, onAdd, onCancel }: RouteFormProps) {
  const [funding, setFunding] = useState<FundingMethod>("BANK_TRANSFER");
  const [payout, setPayout] = useState<PayoutMethod>("MOBILE_WALLET");
  const [collectionId, setCollectionId] = useState(SAMPLE_COLLECTION_PARTNERS[0].id);
  const [payoutId, setPayoutId] = useState(SAMPLE_PAYOUT_PARTNERS[0].id);
  const isTaken = routes.some((route) => route.fundingMethod === funding && route.payoutMethod === payout);

  const field = (id: string, label: string, value: string, items: Record<string, string>, onChange: (next: string) => void) => (
    <div className="flex flex-col gap-2">
      <Label id={id}>{label}</Label>
      <Select value={value} items={items} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger aria-labelledby={id} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          {Object.entries(items).map(([key, text]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-muted/30 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {field("route-funding", "Customer pays by", funding, FUNDING_METHOD, (next) => setFunding(next as FundingMethod))}
        {field("route-payout", "Recipient gets", payout, PAYOUT_METHOD, (next) => setPayout(next as PayoutMethod))}
        {field("route-collection", "Collected by", collectionId, COLLECTION_ITEMS, setCollectionId)}
        {payout === "CASH_PICKUP" ? (
          <div className="flex flex-col gap-2">
            <Label>Paid out by</Label>
            <p className="flex h-9 items-center text-[13px] text-muted-foreground">Your branch, in cash</p>
          </div>
        ) : (
          field("route-payout-partner", "Paid out by", payoutId, PAYOUT_ITEMS, setPayoutId)
        )}
      </div>
      {isTaken && <p className="text-xs text-destructive">This corridor already has a {FUNDING_METHOD[funding].toLowerCase()} to {PAYOUT_METHOD[payout].toLowerCase()} route.</p>}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button disabled={isTaken} onClick={onAdd}>Add route</Button>
      </div>
    </div>
  );
}

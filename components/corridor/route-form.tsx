"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import type { CorridorRoute, FundingMethod, NewRouteInput, PayoutMethod } from "@/features/corridor/corridor.types";
import { usePartnerOptions } from "@/features/partner/partner.hooks";

interface RouteFormProps {
  routes: CorridorRoute[];
  isSaving: boolean;
  onAdd: (input: NewRouteInput) => void;
  onCancel: () => void;
}

/** A new route starts off; turning it on is where both partners are checked. */
export function RouteForm({ routes, isSaving, onAdd, onCancel }: RouteFormProps) {
  const [funding, setFunding] = useState<FundingMethod>("BANK_TRANSFER");
  const [payout, setPayout] = useState<PayoutMethod>("MOBILE_WALLET");
  // Null until chosen, so the first partner loaded is the starting choice.
  const [chosenCollectionId, setCollectionId] = useState<string | null>(null);
  const [chosenPayoutId, setPayoutId] = useState<string | null>(null);
  const partnerOptions = usePartnerOptions();

  const partners = partnerOptions.data?.pages.flatMap((page) => page.data) ?? [];
  const partnerItems = Object.fromEntries(partners.map((partner) => [partner.id, partner.label]));
  const firstPartnerId = partners[0]?.id ?? "";
  const collectionId = chosenCollectionId ?? firstPartnerId;
  const payoutId = chosenPayoutId ?? firstPartnerId;
  const isCash = payout === "CASH_PICKUP";
  const isTaken = routes.some((route) => route.fundingMethod === funding && route.payoutMethod === payout);
  const hasNoPartners = partnerOptions.isSuccess && partners.length === 0;

  const add = () => {
    const input: NewRouteInput = { fundingMethod: funding, payoutMethod: payout, collectionConnectionId: collectionId };
    if (!isCash) input.payoutConnectionId = payoutId;
    onAdd(input);
  };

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
        {field("route-collection", "Collected by", collectionId, partnerItems, setCollectionId)}
        {isCash && (
          <div className="flex flex-col gap-2">
            <Label>Paid out by</Label>
            <p className="flex h-9 items-center text-[13px] text-muted-foreground">Your branch, in cash</p>
          </div>
        )}
        {!isCash && field("route-payout-partner", "Paid out by", payoutId, partnerItems, setPayoutId)}
      </div>
      {partnerOptions.hasNextPage && (
        <Button variant="ghost" size="sm" className="self-start" disabled={partnerOptions.isFetchingNextPage} onClick={() => partnerOptions.fetchNextPage()}>
          Load more partners
        </Button>
      )}
      {partnerOptions.isError && <p className="text-xs text-destructive">We couldn’t load your partners. Close this and try again.</p>}
      {hasNoPartners && <p className="text-xs text-destructive">You have no active partners yet. Add one on the Partners page first.</p>}
      {isTaken && <p className="text-xs text-destructive">This corridor already has a {FUNDING_METHOD[funding].toLowerCase()} to {PAYOUT_METHOD[payout].toLowerCase()} route.</p>}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button disabled={isTaken || collectionId === "" || isSaving} onClick={add}>{isSaving ? "Adding…" : "Add route"}</Button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ID_TYPE, PICKUP_STATE } from "@/features/cash-pickup/cash-pickup.labels";
import { canPayCash } from "@/features/cash-pickup/cash-pickup.rules";
import type { PickupIdType, PickupLookup } from "@/features/cash-pickup/cash-pickup.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface LookupResultProps {
  result: PickupLookup;
  onClaim: (idType: PickupIdType) => void;
  onConfirm: () => void;
}

const warningFor = (result: PickupLookup): string | null => {
  if (result.state === "NOT_READY") return "This transfer is not ready for pickup. Do not hand over cash.";
  if (result.state === "PAID") return "This transfer is already paid. Do not hand over cash.";
  if (result.state === "CLAIMED" && !result.claim?.claimedByCaller) return "Already claimed. Do not hand over cash.";
  return null;
};

export function LookupResult({ result, onClaim, onConfirm }: LookupResultProps) {
  const [idType, setIdType] = useState<PickupIdType | null>(null);
  const bureau = useBureau();
  const { label, badge } = PICKUP_STATE[result.state];
  const warning = warningFor(result);
  const isBranchless = bureau.role === "OPERATIONS" && bureau.branch === null;
  const canClaim = result.state === "READY" && canPayCash(bureau);
  const isOwnClaim = result.claim?.claimedByCaller === true;
  const payingBranch = result.claim?.branch ?? bureau.branch;

  return (
    <div className="flex flex-col gap-4 text-[13px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
            {result.payment ? `${formatMinor(result.payment.amountMinor, result.payment.currency)} ${result.payment.currency}` : "Amount hidden"}
          </p>
          <p className="mt-2 text-muted-foreground">
            {result.payment ? `to ${result.payment.beneficiary.fullName}` : "Shown only to staff who can pay this transfer."}
          </p>
        </div>
        <span className={`rounded-md px-2 leading-6 font-medium ${badge}`}>{label}</span>
      </div>

      {warning && <p className="rounded-lg bg-critical px-3 py-2 text-critical-foreground">{warning}</p>}

      <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 px-4 py-3">
        <div>
          <dt className="text-xs text-muted-foreground">Reference</dt>
          <dd className="mt-0.5 font-mono">{result.reference}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{result.claim ? "Claimed at" : "Your branch"}</dt>
          <dd className="mt-0.5">
            {payingBranch?.name ?? "None assigned"}
            {result.claim && <span className="text-muted-foreground"> {formatDay(result.claim.claimedAt)}, {formatTime(result.claim.claimedAt)}</span>}
          </dd>
        </div>
      </dl>

      {canClaim && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-1 flex-col gap-2">
            <Label id="pickup-id-type">Photo ID you checked</Label>
            <Select value={idType} items={ID_TYPE} onValueChange={setIdType}>
              <SelectTrigger aria-labelledby="pickup-id-type" className="w-full min-w-44"><SelectValue placeholder="Choose the ID" /></SelectTrigger>
              <SelectContent>
                {Object.entries(ID_TYPE).map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button disabled={idType === null} onClick={() => idType && onClaim(idType)}>Claim pickup</Button>
        </div>
      )}
      {result.state === "READY" && !canClaim && !isBranchless && <p className="text-muted-foreground">Only Operations staff can claim a pickup.</p>}
      {result.state === "READY" && isBranchless && <p className="text-muted-foreground">You need a branch before you can claim a pickup.</p>}
      {isOwnClaim && isBranchless && <p className="text-muted-foreground">You need a branch before you can confirm this pickup.</p>}
      {isOwnClaim && !isBranchless && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground">Count the cash with the beneficiary first.</p>
          <Button onClick={onConfirm}>Confirm cash handed over</Button>
        </div>
      )}
    </div>
  );
}

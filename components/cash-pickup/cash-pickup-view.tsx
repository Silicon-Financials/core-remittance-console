"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CashPickupIcon } from "@/components/icons/operations-icons";
import { PageHeader } from "@/components/page-header";
import { PICKUP_ACTIONS } from "@/features/cash-pickup/cash-pickup.actions";
import { isNotFound, useClaimPickup, useLookupPickup, useResolvePickup } from "@/features/cash-pickup/cash-pickup.hooks";
import { canLookUpPickup } from "@/features/cash-pickup/cash-pickup.rules";
import type { PickupIdType, PickupLookup } from "@/features/cash-pickup/cash-pickup.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { PickupList } from "./pickup-list";
import { PickupLookupCard } from "./pickup-lookup-card";
import { PickupSteps } from "./pickup-steps";
import { PickupSummary } from "./pickup-summary";

const stepFor = (result: PickupLookup | null): number => {
  if (result?.state === "READY") return 1;
  if (result?.claim?.claimedByCaller) return 2;
  if (result?.state === "PAID") return 4;
  return 0;
};

export function CashPickupView() {
  const { role, branch } = useBureau();
  const isBranchless = role === "OPERATIONS" && branch === null;
  const [reference, setReference] = useState<string | null>(null);
  const [isConfirming, setConfirming] = useState(false);
  const lookup = useLookupPickup();
  const claim = useClaimPickup();
  const resolve = useResolvePickup();

  // Only a settled lookup is shown, so no instruction to hand over cash outlives a claim that failed or timed out.
  const isChecking = lookup.isPending || claim.isPending || resolve.isPending;
  let result: PickupLookup | null = null;
  if (!isChecking && lookup.data) result = lookup.data;
  const missedReference = !isChecking && isNotFound(lookup.error) ? reference : null;

  const lookUp = (next: string) => {
    setReference(next);
    lookup.mutate(next);
  };
  const refreshLookup = () => {
    if (reference) lookup.mutate(reference);
  };

  // Whatever the claim's answer (201, 409 or a timeout), the card shows what a fresh lookup says.
  const claimPickup = (idType: PickupIdType) => {
    if (result) claim.mutate({ transferId: result.transferId, idType }, { onSettled: refreshLookup });
  };

  const confirmPayment = () => {
    if (result?.claim) resolve.mutate({ pickupId: result.claim.id, outcome: "CONFIRMED", reason: null }, { onSettled: refreshLookup });
    setConfirming(false);
  };

  let description = "Pay beneficiaries in cash and follow every claim.";
  if (role === "OPERATIONS" && branch) description = `Pay beneficiaries in cash at ${branch.name}.`;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Cash Pickup" description={description} />
      {isBranchless && (
        <p role="status" className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
          You are not assigned to a branch, so you cannot claim a pickup and have no pickup history. You can still confirm a claim you made before. Ask a bureau admin to assign you a branch.
        </p>
      )}
      {canLookUpPickup(role) && (
        <div className="grid gap-4 @3xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <PickupLookupCard result={result} missedReference={missedReference} isChecking={isChecking} onLookUp={lookUp} onClaim={claimPickup} onConfirm={() => setConfirming(true)} />
          <PickupSteps current={stepFor(result)} />
        </div>
      )}
      <PickupList />
      {isConfirming && result?.payment && (
        <ConfirmDialog
          {...PICKUP_ACTIONS.confirm}
          icon={CashPickupIcon}
          summary={<PickupSummary amountMinor={result.payment.amountMinor} currency={result.payment.currency} beneficiaryName={result.payment.beneficiary.fullName} />}
          onConfirm={confirmPayment}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CashPickupIcon } from "@/components/icons/operations-icons";
import { PageHeader } from "@/components/page-header";
import { PICKUP_ACTIONS } from "@/features/cash-pickup/cash-pickup.actions";
import { canLookUpPickup } from "@/features/cash-pickup/cash-pickup.rules";
import { useSamplePickups } from "@/features/cash-pickup/cash-pickup.sample";
import type { PickupIdType, PickupLookup } from "@/features/cash-pickup/cash-pickup.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { PickupList } from "./pickup-list";
import { PickupLookupCard } from "./pickup-lookup-card";
import { PickupSteps } from "./pickup-steps";
import { PickupSummary } from "./pickup-summary";

const stepFor = (result: PickupLookup | null): number => {
  if (result?.state === "READY") return 1;
  if (result?.claim?.claimedByCaller) return 2;
  if (result?.state === "PAID") return 3;
  return 0;
};

export function CashPickupView() {
  const pickups = useSamplePickups();
  const { role, branch } = useBureau();
  const isBranchless = role === "OPERATIONS" && branch === null;
  const [reference, setReference] = useState<string | null>(null);
  const result = reference === null ? null : pickups.lookUp(reference);
  const missedReference = result === null ? reference : null;

  const claim = (idType: PickupIdType) => {
    if (result) pickups.claim(result.transferId, idType);
  };

  const [isConfirming, setConfirming] = useState(false);

  const confirm = () => {
    if (result?.claim) pickups.resolve(result.claim.id, "CONFIRMED", null);
    setConfirming(false);
  };

  let description = "Pay beneficiaries in cash and follow every claim.";
  if (role === "OPERATIONS" && branch) description = `Pay beneficiaries in cash at ${branch.name}.`;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Cash Pickup" description={description} />
      {isBranchless && (
        <p role="status" className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
          You are not assigned to a branch, so you cannot claim or confirm a pickup. Ask a bureau admin to assign you one.
        </p>
      )}
      {canLookUpPickup(role) && (
        <div className="grid gap-4 @3xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <PickupLookupCard result={result} missedReference={missedReference} onLookUp={setReference} onClaim={claim} onConfirm={() => setConfirming(true)} />
          <PickupSteps current={stepFor(result)} />
        </div>
      )}
      <PickupList rows={pickups.rows} onResolve={pickups.resolve} />
      {isConfirming && result?.payment && (
        <ConfirmDialog
          {...PICKUP_ACTIONS.confirm}
          icon={CashPickupIcon}
          summary={<PickupSummary amountMinor={result.payment.amountMinor} currency={result.payment.currency} beneficiaryName={result.payment.beneficiary.fullName} />}
          onConfirm={confirm}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

"use client";

import { useState } from "react";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { PageHeader } from "@/components/page-header";
import { canLookUpPickup } from "@/features/cash-pickup/cash-pickup.rules";
import { useSamplePickups } from "@/features/cash-pickup/cash-pickup.sample";
import type { PickupIdType, PickupLookup } from "@/features/cash-pickup/cash-pickup.types";
import { PickupList } from "./pickup-list";
import { PickupLookupCard } from "./pickup-lookup-card";
import { PickupSteps } from "./pickup-steps";

const stepFor = (result: PickupLookup | null): number => {
  if (result?.state === "READY") return 1;
  if (result?.claim?.claimedByCaller) return 2;
  if (result?.state === "PAID") return 3;
  return 0;
};

export function CashPickupView() {
  const pickups = useSamplePickups();
  const [reference, setReference] = useState<string | null>(null);
  const result = reference === null ? null : pickups.lookUp(reference);
  const missedReference = result === null ? reference : null;

  const claim = (idType: PickupIdType) => {
    if (result) pickups.claim(result.transferId, idType);
  };

  const confirm = () => {
    if (result?.claim) pickups.resolve(result.claim.id, "CONFIRMED", null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Cash Pickup" description="Pay beneficiaries in cash and follow every claim." />
      {canLookUpPickup(SAMPLE_SESSION.bureau.role) && (
        <div className="grid gap-4 @3xl/shell:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <PickupLookupCard result={result} missedReference={missedReference} onLookUp={setReference} onClaim={claim} onConfirm={confirm} />
          <PickupSteps current={stepFor(result)} />
        </div>
      )}
      <PickupList rows={pickups.rows} onResolve={pickups.resolve} />
    </div>
  );
}

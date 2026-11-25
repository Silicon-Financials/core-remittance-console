"use client";

import { useState } from "react";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { FactRow } from "@/components/fact-row";
import { CreatedIcon, ReferenceIcon, StatusIcon } from "@/components/icons/detail-icons";
import { CashPickupIcon, KycReviewIcon } from "@/components/icons/operations-icons";
import { BranchesIcon, StaffIcon } from "@/components/icons/settings-icons";
import { ReasonDialog } from "@/components/reason-dialog";
import { RecordDialog } from "@/components/record-dialog";
import { RecordSummary } from "@/components/record-summary";
import { Button } from "@/components/ui/button";
import { ID_TYPE, PICKUP_STATUS } from "@/features/cash-pickup/cash-pickup.labels";
import { canConfirmPickup, canResolvePickup } from "@/features/cash-pickup/cash-pickup.rules";
import type { PickupOutcome, PickupRow } from "@/features/cash-pickup/cash-pickup.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

const RESOLVE_COPY: Record<PickupOutcome, { title: string; description: string; submitLabel: string }> = {
  CONFIRMED: { title: "Record as paid", description: "Use this when the cash was handed over but never confirmed.", submitLabel: "Record as paid" },
  RELEASED: { title: "Release this claim", description: "Use this only when no cash was handed over. It can then be claimed again.", submitLabel: "Release claim" },
};

interface PickupDialogProps {
  row: PickupRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onResolve: (outcome: PickupOutcome, reason: string | null) => void;
}

export function PickupDialog({ row, isOpen, onOpenChange, onResolve }: PickupDialogProps) {
  const [outcome, setOutcome] = useState<PickupOutcome | null>(null);
  const { user, bureau } = SAMPLE_SESSION;
  const amount = `${formatMinor(row.amountMinor, row.currency)} ${row.currency}`;
  const { label, badge } = PICKUP_STATUS[row.status];

  const submitResolution = (reason: string) => {
    if (outcome) onResolve(outcome, reason);
    setOutcome(null);
  };

  let footer = null;
  if (canConfirmPickup(row, bureau.role, user.id)) {
    footer = <Button onClick={() => onResolve("CONFIRMED", null)}>Confirm cash handed over</Button>;
  }
  if (canResolvePickup(row, bureau.role, user.id)) {
    footer = (
      <>
        <Button variant="outline" onClick={() => setOutcome("RELEASED")}>Release claim</Button>
        <Button onClick={() => setOutcome("CONFIRMED")}>Record as paid</Button>
      </>
    );
  }

  return (
    <RecordDialog title={`${amount} to ${row.beneficiaryName}`} reference={row.reference} isOpen={isOpen} onOpenChange={onOpenChange} footer={footer}>
      <dl className="mt-4 px-5 text-sm">
        <FactRow icon={StatusIcon} label="Status">
          <span className={`inline-flex items-center gap-1.5 rounded-md px-2 text-[13px] leading-6 font-medium ${badge}`}>
            <span className="size-1.5 rounded-full bg-current" />
            {label}
          </span>
        </FactRow>
        <FactRow icon={ReferenceIcon} label="Reference"><span className="font-mono text-[13px]">{row.reference}</span></FactRow>
        <FactRow icon={BranchesIcon} label="Branch">{row.branch.name} <span className="ms-1.5 text-muted-foreground">{row.branch.code}</span></FactRow>
        <FactRow icon={KycReviewIcon} label="ID checked">{ID_TYPE[row.idType]}</FactRow>
        <FactRow icon={StaffIcon} label="Claimed by">{row.claimedBy.name}</FactRow>
        <FactRow icon={CreatedIcon} label="Claimed">
          {formatDay(row.claimedAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(row.claimedAt)}</span>
        </FactRow>
        {row.resolvedAt && (
          <FactRow icon={CashPickupIcon} label={row.status === "RELEASED" ? "Released" : "Handed over"}>
            {formatDay(row.resolvedAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(row.resolvedAt)} by {row.resolvedBy?.name}</span>
          </FactRow>
        )}
      </dl>
      {row.resolutionReason && (
        <section className="mx-5 mt-4 rounded-xl bg-muted/50 px-4 py-3.5">
          <h3 className="text-sm font-medium">Reason</h3>
          <p className="mt-1 text-[13px] text-muted-foreground">{row.resolutionReason}</p>
        </section>
      )}
      {outcome && (
        <ReasonDialog {...RESOLVE_COPY[outcome]} isDestructive={outcome === "RELEASED"} onSubmit={submitResolution} onClose={() => setOutcome(null)}>
          <RecordSummary
            name={row.beneficiaryName}
            detail={amount}
            facts={[{ label: "Branch", value: row.branch.name }, { label: "Reference", value: row.reference }]}
          />
        </ReasonDialog>
      )}
    </RecordDialog>
  );
}

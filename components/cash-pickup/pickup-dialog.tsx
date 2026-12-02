"use client";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import { FactRow } from "@/components/fact-row";
import { CreatedIcon, ReferenceIcon, StatusIcon } from "@/components/icons/detail-icons";
import { CashPickupIcon, KycReviewIcon } from "@/components/icons/operations-icons";
import { BranchesIcon, StaffIcon } from "@/components/icons/settings-icons";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/auth.hooks";
import { ID_TYPE, PICKUP_STATUS } from "@/features/cash-pickup/cash-pickup.labels";
import { canConfirmPickup, canResolvePickup } from "@/features/cash-pickup/cash-pickup.rules";
import type { PickupAction } from "@/features/cash-pickup/cash-pickup.actions";
import type { PickupRow } from "@/features/cash-pickup/cash-pickup.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

interface PickupDialogProps {
  row: PickupRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAction: (action: PickupAction) => void;
}

export function PickupDialog({ row, isOpen, onOpenChange, onAction }: PickupDialogProps) {
  const { bureau } = SAMPLE_SESSION;
  // Empty until the session loads, which matches no claim, so no action shows early.
  const userId = useSession().data?.user.id ?? "";
  const amount = `${formatMinor(row.amountMinor, row.currency)} ${row.currency}`;
  const { label, badge } = PICKUP_STATUS[row.status];

  let footer = null;
  if (canConfirmPickup(row, bureau.role, userId)) {
    footer = <Button onClick={() => onAction("confirm")}>Confirm cash handed over</Button>;
  }
  if (canResolvePickup(row, bureau.role, userId)) {
    footer = (
      <>
        <Button variant="outline" onClick={() => onAction("release")}>Release claim</Button>
        <Button onClick={() => onAction("record")}>Record as paid</Button>
      </>
    );
  }

  return (
    <RecordDialog title={`${amount} to ${row.beneficiaryName}`} copy={{ label: "Reference", value: row.reference }} isOpen={isOpen} onOpenChange={onOpenChange} footer={footer}>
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
    </RecordDialog>
  );
}

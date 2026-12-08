"use client";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon } from "@/components/icons/detail-icons";
import { CustomersIcon } from "@/components/icons/operations-icons";
import { CorridorsIcon, InvitationsIcon, PricingIcon } from "@/components/icons/settings-icons";
import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { KYC_STATUS } from "@/features/kyc/kyc.labels";
import { canDecideKyc } from "@/features/kyc/kyc.rules";
import type { KycDecision, KycFile } from "@/features/kyc/kyc.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { formatAge, formatDay, formatTime } from "@/lib/date";
import { KycChecklist } from "./kyc-checklist";
import { KycDocuments } from "./kyc-documents";

interface KycFilePaneProps {
  file: KycFile;
  now: number;
  onDecide: (decision: KycDecision) => void;
}

export function KycFilePane({ file, now, onDecide }: KycFilePaneProps) {
  const { role } = useBureau();
  const { customer } = file;
  const kyc = customer.kyc;
  if (!kyc) return <PanelEmpty title="No KYC file" detail="This customer hasn’t started verification." />;

  const canDecide = canDecideKyc(kyc.status, role);
  const nationality = customer.nationality ? COUNTRY_NAME[customer.nationality] ?? customer.nationality : "—";

  return (
    <div className="@container/file flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="text-lg font-medium">{customer.legalName ?? "No name given"}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {KYC_STATUS[kyc.status]}
            {kyc.submittedAt && <> · submitted {formatAge(kyc.submittedAt, now)} ago</>}
          </p>
        </div>
        {canDecide && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onDecide("REJECTED")}>Reject</Button>
            <Button variant="outline" onClick={() => onDecide("CHANGES_REQUESTED")}>Request changes</Button>
            <Button onClick={() => onDecide("APPROVED")}>Approve</Button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 px-5 py-5">
        {kyc.customerMessage && (
          <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">Told the customer: “{kyc.customerMessage}”</p>
        )}
        <div className="grid gap-5 @3xl/file:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <dl className="text-sm">
            <FactRow icon={CustomersIcon} label="Born">{customer.dateOfBirth ? formatDay(customer.dateOfBirth) : "—"}</FactRow>
            <FactRow icon={CorridorsIcon} label="Nationality">{nationality}</FactRow>
            <FactRow icon={InvitationsIcon} label="Contact">
              {customer.user.email} {customer.phone && <span className="ms-1.5 text-muted-foreground tabular-nums">{customer.phone}</span>}
            </FactRow>
            <FactRow icon={PricingIcon} label="TIN">{kyc.tinNumber ?? <span className="text-muted-foreground">By certificate</span>}</FactRow>
            {kyc.submittedAt && (
              <FactRow icon={CreatedIcon} label="Submitted">
                {formatDay(kyc.submittedAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(kyc.submittedAt)}</span>
              </FactRow>
            )}
          </dl>
          <KycChecklist missing={file.missing} />
        </div>
        <KycDocuments customerId={customer.id} documents={file.documents} />
        {!canDecide && kyc.status === "PENDING_REVIEW" && (
          <p className="text-[13px] text-muted-foreground">Only compliance staff can decide on a submission.</p>
        )}
      </div>
    </div>
  );
}

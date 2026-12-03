"use client";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon } from "@/components/icons/detail-icons";
import { CustomersIcon } from "@/components/icons/operations-icons";
import { CorridorsIcon, InvitationsIcon, PricingIcon } from "@/components/icons/settings-icons";
import { Button } from "@/components/ui/button";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { QUEUE_STATUS } from "@/features/kyc/kyc.labels";
import { canDecideKyc } from "@/features/kyc/kyc.rules";
import { SAMPLE_KYC_NOW } from "@/features/kyc/kyc.sample";
import type { KycDecision, KycFile } from "@/features/kyc/kyc.types";
import { formatAge, formatDay, formatTime } from "@/lib/date";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { KycChecklist } from "./kyc-checklist";
import { KycDocuments } from "./kyc-documents";

interface KycFilePaneProps {
  file: KycFile;
  onDecide: (decision: KycDecision) => void;
}

export function KycFilePane({ file, onDecide }: KycFilePaneProps) {
  const { role } = useBureau();
  const canDecide = canDecideKyc(file, role);

  return (
    <div className="@container/file flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 className="text-lg font-medium">{file.legalName}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            {QUEUE_STATUS[file.status]} · submitted {formatAge(file.submittedAt, SAMPLE_KYC_NOW)} ago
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
        {file.customerMessage && (
          <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">Asked the customer: “{file.customerMessage}”</p>
        )}
        <div className="grid gap-5 @3xl/file:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <dl className="text-sm">
            <FactRow icon={CustomersIcon} label="Born">{formatDay(`${file.dateOfBirth}T00:00:00Z`)}</FactRow>
            <FactRow icon={CorridorsIcon} label="Nationality">{COUNTRY_NAME[file.nationality] ?? file.nationality}</FactRow>
            <FactRow icon={InvitationsIcon} label="Contact">
              {file.email} <span className="ms-1.5 text-muted-foreground tabular-nums">{file.phone}</span>
            </FactRow>
            <FactRow icon={PricingIcon} label="TIN">{file.tinNumber ?? <span className="text-muted-foreground">By certificate</span>}</FactRow>
            <FactRow icon={CreatedIcon} label="Submitted">
              {formatDay(file.submittedAt)} <span className="ms-1.5 text-muted-foreground">{formatTime(file.submittedAt)}</span>
            </FactRow>
          </dl>
          <KycChecklist file={file} />
        </div>
        <KycDocuments documents={file.documents} />
        {!canDecide && file.status === "PENDING_REVIEW" && (
          <p className="text-[13px] text-muted-foreground">Only compliance staff can decide on a submission.</p>
        )}
      </div>
    </div>
  );
}

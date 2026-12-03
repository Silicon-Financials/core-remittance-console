"use client";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon, StatusIcon } from "@/components/icons/detail-icons";
import { CustomersIcon, KycReviewIcon } from "@/components/icons/operations-icons";
import { CorridorsIcon, InvitationsIcon } from "@/components/icons/settings-icons";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COUNTRY_NAME, CUSTOMER_STATUS, KYC_STATUS } from "@/features/customer/customer.labels";
import { canChangeCustomerStatus } from "@/features/customer/customer.rules";
import { sampleCustomerBeneficiaries, sampleCustomerTransfers } from "@/features/customer/customer.sample";
import type { CustomerRow } from "@/features/customer/customer.types";
import { formatDay } from "@/lib/date";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { CustomerBeneficiaries, CustomerTransfers } from "./customer-activity";

interface CustomerDialogProps {
  row: CustomerRow;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onChangeStatus: () => void;
}

export function CustomerDialog({ row, isOpen, onOpenChange, onChangeStatus }: CustomerDialogProps) {
  const { role } = useBureau();
  const status = CUSTOMER_STATUS[row.status];
  const kyc = KYC_STATUS[row.kycStatus];

  let footer = null;
  if (canChangeCustomerStatus(role)) {
    const isActive = row.status === "ACTIVE";
    footer = (
      <Button variant={isActive ? "destructive" : "default"} onClick={onChangeStatus}>
        {isActive ? "Suspend customer" : "Reactivate customer"}
      </Button>
    );
  }

  return (
    <RecordDialog title={row.legalName} copy={{ label: "Email", value: row.email }} isOpen={isOpen} onOpenChange={onOpenChange} footer={footer}>
      <dl className="mt-4 px-5 pb-5 text-sm">
        <FactRow icon={StatusIcon} label="Account">
          <span className="flex items-center gap-2"><span className={`size-1.5 rounded-full ${status.dot}`} />{status.label}</span>
        </FactRow>
        <FactRow icon={KycReviewIcon} label="KYC">
          <span className="flex items-center gap-2"><span className={`size-1.5 rounded-full ${kyc.dot}`} />{kyc.label}</span>
        </FactRow>
        <FactRow icon={InvitationsIcon} label="Contact">
          {row.email} <span className="ms-1.5 text-muted-foreground tabular-nums">{row.phone}</span>
        </FactRow>
        <FactRow icon={CorridorsIcon} label="Nationality">{COUNTRY_NAME[row.nationality] ?? row.nationality}</FactRow>
        <FactRow icon={CustomersIcon} label="Born">{formatDay(`${row.dateOfBirth}T00:00:00Z`)}</FactRow>
        <FactRow icon={CreatedIcon} label="Joined">{formatDay(row.createdAt)}</FactRow>
      </dl>
      <Tabs defaultValue="transfers" className="gap-0">
        <TabsList variant="line" className="h-11! w-full justify-start border-y px-4">
          <TabsTrigger value="transfers" className="flex-none px-2">Transfers <span className="text-muted-foreground tabular-nums">{row.transferCount}</span></TabsTrigger>
          <TabsTrigger value="beneficiaries" className="flex-none px-2">Beneficiaries <span className="text-muted-foreground tabular-nums">{row.beneficiaryCount}</span></TabsTrigger>
        </TabsList>
        <TabsContent value="transfers" className="px-5 py-3"><CustomerTransfers transfers={sampleCustomerTransfers(row)} /></TabsContent>
        <TabsContent value="beneficiaries" className="px-5 py-4"><CustomerBeneficiaries beneficiaries={sampleCustomerBeneficiaries(row)} /></TabsContent>
      </Tabs>
    </RecordDialog>
  );
}

"use client";

import { FactRow } from "@/components/fact-row";
import { CreatedIcon, StatusIcon } from "@/components/icons/detail-icons";
import { CustomersIcon, KycReviewIcon } from "@/components/icons/operations-icons";
import { CorridorsIcon, InvitationsIcon } from "@/components/icons/settings-icons";
import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { COUNTRY_NAME, CUSTOMER_STATUS, customerName, KYC_STATUS, NOT_PROVIDED } from "@/features/customer/customer.labels";
import { canChangeCustomerStatus } from "@/features/customer/customer.rules";
import type { CustomerRow } from "@/features/customer/customer.types";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { formatDay } from "@/lib/date";
import { CustomerBeneficiaries } from "./customer-beneficiaries";
import { CustomerTransfers } from "./customer-transfers";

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

  let nationality = NOT_PROVIDED;
  if (row.nationality) nationality = COUNTRY_NAME[row.nationality] ?? row.nationality;

  return (
    <RecordDialog title={customerName(row)} copy={{ label: "Email", value: row.email }} isOpen={isOpen} onOpenChange={onOpenChange} footer={footer}>
      <dl className="mt-4 px-5 pb-5 text-sm">
        <FactRow icon={StatusIcon} label="Account">
          <span className="flex items-center gap-2"><span className={`size-1.5 rounded-full ${status.dot}`} />{status.label}</span>
        </FactRow>
        <FactRow icon={KycReviewIcon} label="KYC">
          <span className="flex items-center gap-2"><span className={`size-1.5 rounded-full ${kyc.dot}`} />{kyc.label}</span>
        </FactRow>
        <FactRow icon={InvitationsIcon} label="Contact">
          {row.email} <span className="ms-1.5 text-muted-foreground tabular-nums">{row.phone ?? "No phone yet"}</span>
        </FactRow>
        <FactRow icon={CorridorsIcon} label="Nationality">{nationality}</FactRow>
        <FactRow icon={CustomersIcon} label="Born">{row.dateOfBirth ? formatDay(`${row.dateOfBirth}T00:00:00Z`) : NOT_PROVIDED}</FactRow>
        <FactRow icon={CreatedIcon} label="Joined">{formatDay(row.createdAt)}</FactRow>
      </dl>
      <Tabs defaultValue="transfers" className="gap-0">
        <TabsList variant="line" className="h-11! w-full justify-start border-y px-4">
          <TabsTrigger value="transfers" className="flex-none px-2">Transfers</TabsTrigger>
          <TabsTrigger value="beneficiaries" className="flex-none px-2">Beneficiaries</TabsTrigger>
        </TabsList>
        <TabsContent value="transfers" className="px-5 py-3"><CustomerTransfers customerId={row.id} /></TabsContent>
        <TabsContent value="beneficiaries" className="px-5 py-4"><CustomerBeneficiaries customerId={row.id} isOpen={isOpen} /></TabsContent>
      </Tabs>
    </RecordDialog>
  );
}

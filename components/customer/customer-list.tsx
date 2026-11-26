"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { CustomersIcon } from "@/components/icons/operations-icons";
import { Pager } from "@/components/pager";
import { SearchInput } from "@/components/search-input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CUSTOMER_ACTIONS } from "@/features/customer/customer.actions";
import { KYC_STATUS } from "@/features/customer/customer.labels";
import { SAMPLE_CUSTOMERS } from "@/features/customer/customer.sample";
import type { CustomerRow, CustomerStatus, KycStatus } from "@/features/customer/customer.types";
import { matchesSearch } from "@/lib/search";
import { toast } from "@/lib/toast";
import { CustomerDialog } from "./customer-dialog";
import { CustomerTable } from "./customer-table";

type AccountFilter = "any" | CustomerStatus;
const ACCOUNT_FILTERS: Record<AccountFilter, string> = { any: "Any account", ACTIVE: "Active", SUSPENDED: "Suspended" };

export function CustomerList() {
  const [search, setSearch] = useState("");
  const [kyc, setKyc] = useState<KycStatus | null>(null);
  const [account, setAccount] = useState<AccountFilter>("any");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [opened, setOpened] = useState<CustomerRow | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [isConfirming, setConfirming] = useState(false);

  const matches = SAMPLE_CUSTOMERS.filter((row) => {
    if (kyc !== null && row.kycStatus !== kyc) return false;
    if (account !== "any" && row.status !== account) return false;
    return matchesSearch(search, [row.legalName, row.email, row.phone]);
  });
  const rows = matches.slice((page - 1) * limit, page * limit);

  const resetPage = () => setPage(1);

  const changeSearch = (next: string) => {
    setSearch(next);
    resetPage();
  };

  const changeKyc = (next: KycStatus | null) => {
    setKyc(next);
    resetPage();
  };

  const changeAccount = (next: AccountFilter | null) => {
    setAccount(next ?? "any");
    resetPage();
  };

  const changeLimit = (next: number) => {
    setLimit(next);
    resetPage();
  };

  const openCustomer = (row: CustomerRow) => {
    setOpened(row);
    setOpen(true);
  };

  // The record closes first, so the confirmation never stacks on it.
  const startStatusChange = () => {
    setOpen(false);
    setConfirming(true);
  };

  const finishStatusChange = () => {
    toast("Sample data: nothing was sent");
    setConfirming(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
        <SearchInput label="Name, email or phone" value={search} onChange={changeSearch} />
        <Select value={account} items={ACCOUNT_FILTERS} onValueChange={changeAccount}>
          <SelectTrigger size="sm" aria-label="Account status" className="shrink-0 text-[13px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(ACCOUNT_FILTERS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Separator orientation="vertical" className="h-5 self-center!" />
        <FilterChips label="Filter by KYC status" value={kyc} options={KYC_STATUS} onChange={changeKyc} />
      </div>
      <Card className="gap-0 py-0">
        <CustomerTable rows={rows} onOpen={openCustomer} />
        <Pager page={page} limit={limit} total={matches.length} onPageChange={setPage} onLimitChange={changeLimit} />
      </Card>
      {opened && <CustomerDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} onChangeStatus={startStatusChange} />}
      {opened && isConfirming && (
        <ConfirmDialog
          {...CUSTOMER_ACTIONS[opened.status]}
          icon={CustomersIcon}
          summary={<>{opened.legalName}<span className="text-muted-foreground"> · {opened.email}</span></>}
          onConfirm={finishStatusChange}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

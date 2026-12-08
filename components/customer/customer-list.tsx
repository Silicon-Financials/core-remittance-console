"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { CustomersIcon } from "@/components/icons/operations-icons";
import { ListStatus } from "@/components/list-status";
import { Pager } from "@/components/pager";
import { SearchInput } from "@/components/search-input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CUSTOMER_ACTIONS } from "@/features/customer/customer.actions";
import { useChangeCustomerStatus, useCustomers } from "@/features/customer/customer.hooks";
import { customerName, KYC_STATUS } from "@/features/customer/customer.labels";
import type { CustomerRow, CustomerStatus, KycStatus } from "@/features/customer/customer.types";
import { useDebounce } from "@/hooks/use-debounce";
import { CustomerDialog } from "./customer-dialog";
import { CustomerTable } from "./customer-table";

const SEARCH_DELAY_MS = 300;

type AccountFilter = "any" | CustomerStatus;
const ACCOUNT_FILTERS: Record<AccountFilter, string> = { any: "Any account", ACTIVE: "Active", SUSPENDED: "Suspended" };

export function CustomerList() {
  const [search, setSearch] = useState("");
  const [kycStatus, setKycStatus] = useState<KycStatus | null>(null);
  const [account, setAccount] = useState<AccountFilter>("any");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [opened, setOpened] = useState<CustomerRow | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [isConfirming, setConfirming] = useState(false);
  const changeStatus = useChangeCustomerStatus();

  const settledSearch = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const status = account === "any" ? null : account;
  const customers = useCustomers({ page, limit, search: settledSearch, kycStatus, status });

  const changeSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };
  const changeKyc = (next: KycStatus | null) => {
    setKycStatus(next);
    setPage(1);
  };
  const changeAccount = (next: AccountFilter | null) => {
    setAccount(next ?? "any");
    setPage(1);
  };
  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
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

  const confirmStatusChange = (reason: string | null) => {
    if (opened && reason) changeStatus.mutate({ customerId: opened.id, from: opened.status, reason });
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
        <FilterChips label="Filter by KYC status" value={kycStatus} options={KYC_STATUS} onChange={changeKyc} />
      </div>
      <Card className="gap-0 py-0">
        <ListStatus isPending={customers.isPending} isError={customers.isError} what="your customers" onRetry={() => customers.refetch()} />
        {customers.data && (
          // Dimmed while the next page or a new search replaces the rows still showing.
          <div className={customers.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <CustomerTable rows={customers.data.data} onOpen={openCustomer} />
            <Pager page={page} limit={limit} total={customers.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />
          </div>
        )}
      </Card>
      {opened && <CustomerDialog key={opened.id} row={opened} isOpen={isOpen} onOpenChange={setOpen} onChangeStatus={startStatusChange} />}
      {opened && isConfirming && (
        <ConfirmDialog
          {...CUSTOMER_ACTIONS[opened.status]}
          icon={CustomersIcon}
          summary={<>{customerName(opened)}<span className="text-muted-foreground"> · {opened.email}</span></>}
          onConfirm={confirmStatusChange}
          onClose={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

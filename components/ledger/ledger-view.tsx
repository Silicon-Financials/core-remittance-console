"use client";

import { useState } from "react";

import { ListStatus } from "@/components/list-status";
import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { useLedgerAccounts, useLedgerCurrencies, useLedgerSummary } from "@/features/ledger/ledger.hooks";
import type { LedgerAccount } from "@/features/ledger/ledger.types";
import { AccountTable } from "./account-table";
import { LedgerStats } from "./ledger-stats";
import { StatementDialog } from "./statement-dialog";

export function LedgerView() {
  // Balances in different currencies never add up, so the page shows one at a time.
  const [chosenCurrency, setChosenCurrency] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [opened, setOpened] = useState<LedgerAccount | null>(null);
  const [isOpen, setOpen] = useState(false);

  const currencies = useLedgerCurrencies();
  const available = currencies.data ?? [];
  let currency: string | null = available[0] ?? null;
  if (chosenCurrency && available.includes(chosenCurrency)) currency = chosenCurrency;
  const summary = useLedgerSummary(currency);
  const accounts = useLedgerAccounts({ currency, page, limit });

  const changeCurrency = (next: string) => {
    setChosenCurrency(next);
    setPage(1);
  };
  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };
  const openAccount = (account: LedgerAccount) => {
    setOpened(account);
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Ledger" description="Where every unit of money sits, in double entry. Open an account for its postings." />
        {available.length > 1 && currency && (
          <Segmented label="Currency" value={currency} options={available.map((code) => ({ value: code, label: code }))} onChange={changeCurrency} />
        )}
      </div>
      <ListStatus isPending={currencies.isPending} isError={currencies.isError} what="your ledger" onRetry={() => currencies.refetch()} />
      {currencies.data && available.length === 0 && (
        <Card className="py-0"><PanelEmpty title="Nothing posted yet" detail="Accounts appear once the first transfer is collected." /></Card>
      )}
      {summary.data && <LedgerStats summary={summary.data} />}
      {currency && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={accounts.isPending} isError={accounts.isError} what="the accounts" onRetry={() => accounts.refetch()} />
          {accounts.data && (
            <div className={accounts.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
              <AccountTable accounts={accounts.data.data} onOpen={openAccount} />
              <Pager page={page} limit={limit} total={accounts.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />
            </div>
          )}
        </Card>
      )}
      {opened && <StatementDialog key={opened.id} account={opened} isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

"use client";

import { useState } from "react";

import { Segmented } from "@/components/overview/segmented";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { LEDGER_CURRENCIES, SAMPLE_LEDGER_ACCOUNTS, sampleLedgerSummary } from "@/features/ledger/ledger.sample";
import type { LedgerAccount } from "@/features/ledger/ledger.types";
import { AccountTable } from "./account-table";
import { LedgerStats } from "./ledger-stats";
import { StatementDialog } from "./statement-dialog";

const CURRENCIES = LEDGER_CURRENCIES.map((currency) => ({ value: currency, label: currency }));

export function LedgerView() {
  // Balances in different currencies never add up, so the page shows one at a time.
  const [currency, setCurrency] = useState(LEDGER_CURRENCIES[0]);
  const [opened, setOpened] = useState<LedgerAccount | null>(null);
  const [isOpen, setOpen] = useState(false);

  const accounts = SAMPLE_LEDGER_ACCOUNTS.filter((account) => account.currency === currency);

  const openAccount = (account: LedgerAccount) => {
    setOpened(account);
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Ledger" description="Where every unit of money sits, in double entry. Open an account for its postings." />
        <Segmented label="Currency" value={currency} options={CURRENCIES} onChange={setCurrency} />
      </div>
      <LedgerStats summary={sampleLedgerSummary(currency)} currency={currency} />
      <Card className="gap-0 py-0">
        <AccountTable accounts={accounts} onOpen={openAccount} />
      </Card>
      {opened && <StatementDialog key={opened.id} account={opened} isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

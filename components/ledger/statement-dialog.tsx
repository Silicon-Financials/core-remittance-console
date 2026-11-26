"use client";

import { useState } from "react";

import { RecordDialog } from "@/components/record-dialog";
import { Button } from "@/components/ui/button";
import { ACCOUNT } from "@/features/ledger/ledger.labels";
import { SAMPLE_POSTING_PAGES, sampleAccountPostings } from "@/features/ledger/ledger.sample";
import type { LedgerAccount } from "@/features/ledger/ledger.types";
import { formatMinor } from "@/lib/money";
import { PostingList } from "./posting-list";

interface StatementDialogProps {
  account: LedgerAccount;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function StatementDialog({ account, isOpen, onOpenChange }: StatementDialogProps) {
  const [pageCount, setPageCount] = useState(1);
  const pages = Array.from({ length: pageCount }, (_, page) => sampleAccountPostings(account, page));
  const postings = pages.flat();
  const hasOlder = pageCount < SAMPLE_POSTING_PAGES;
  const { name, meaning } = ACCOUNT[account.code];
  const owner = account.connection?.label ?? account.branch?.name;

  return (
    <RecordDialog
      title={`${name} · ${account.currency}`}
      copy={{ label: "Account ID", value: account.id }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <div className="px-5 pt-1 pb-5">
        <p className="text-[13px] text-muted-foreground">{meaning}{owner && `, with ${owner}`}.</p>
        <div className="mt-4 rounded-xl bg-muted/50 px-4 py-3.5">
          <p className="text-xs text-muted-foreground">Balance, {account.normalSide === "DEBIT" ? "debit" : "credit"} side</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            {formatMinor(account.balanceMinor, account.currency)} <span className="text-base font-normal text-muted-foreground">{account.currency}</span>
          </p>
          {account.workingPosition && <p className="mt-1.5 text-xs text-muted-foreground">An open position until settled, not money owed or held.</p>}
        </div>
      </div>
      <div className="border-t px-5 pt-4">
        <h3 className="text-sm font-medium">Postings, newest first</h3>
        <PostingList postings={postings} />
        {hasOlder && (
          <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setPageCount(pageCount + 1)}>Show older postings</Button>
        )}
      </div>
    </RecordDialog>
  );
}

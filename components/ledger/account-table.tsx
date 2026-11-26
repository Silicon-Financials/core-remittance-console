import { Fragment } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ACCOUNT, ACCOUNT_GROUPS } from "@/features/ledger/ledger.labels";
import type { LedgerAccount } from "@/features/ledger/ledger.types";
import { formatMinor } from "@/lib/money";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

const ownerOf = (account: LedgerAccount) => account.connection?.label ?? account.branch?.name ?? "Bureau";

interface AccountTableProps {
  accounts: LedgerAccount[];
  onOpen: (account: LedgerAccount) => void;
}

export function AccountTable({ accounts, onOpen }: AccountTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Account</TableHead>
          <TableHead className={HEAD}>Held with</TableHead>
          <TableHead className={HEAD}>Normal side</TableHead>
          <TableHead className={`${HEAD} text-right`}>Balance</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ACCOUNT_GROUPS.map((group) => {
          const rows = accounts.filter((account) => group.codes.includes(account.code));
          if (rows.length === 0) return null;
          return (
            <Fragment key={group.label}>
              <TableRow className="bg-muted/20 hover:bg-muted/20">
                <TableCell colSpan={4} className="px-4 py-2 text-xs">
                  <span className="inline-flex items-center gap-2 font-medium"><span className={`size-2 rounded-full ${group.tone}`} />{group.label}</span>
                  {group.note && <span className="ms-2 text-muted-foreground">{group.note}</span>}
                </TableCell>
              </TableRow>
              {rows.map((account) => (
                <TableRow key={account.id} className="relative">
                  <TableCell className="px-4 py-3">
                    {/* Stretched over the row, so the whole row opens the statement. */}
                    <button
                      type="button"
                      onClick={() => onOpen(account)}
                      className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    >
                      {ACCOUNT[account.code].name}
                    </button>
                    <p className="mt-0.5 text-xs text-muted-foreground">{ACCOUNT[account.code].meaning}</p>
                  </TableCell>
                  <TableCell className="px-4">{ownerOf(account)}</TableCell>
                  <TableCell className="px-4 text-muted-foreground">{account.normalSide === "DEBIT" ? "Debit" : "Credit"}</TableCell>
                  <TableCell className="px-4 text-right tabular-nums">
                    {formatMinor(account.balanceMinor, account.currency)} <span className="text-muted-foreground">{account.currency}</span>
                  </TableCell>
                </TableRow>
              ))}
            </Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}

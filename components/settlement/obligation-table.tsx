import Link from "next/link";

import { PanelEmpty } from "@/components/panel-empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SIDE } from "@/features/settlement/settlement.labels";
import type { SettlementObligation } from "@/features/settlement/settlement.types";
import { formatMinor } from "@/lib/money";
import { DueLabel } from "./due-label";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

export function ObligationTable({ obligations }: { obligations: SettlementObligation[] }) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Partner</TableHead>
          <TableHead className={HEAD}>Side</TableHead>
          <TableHead className={`${HEAD} text-right`}>Amount</TableHead>
          <TableHead className={HEAD}>Settled</TableHead>
          <TableHead className={`${HEAD} text-right`}>Outstanding</TableHead>
          <TableHead className={HEAD}>Due</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {obligations.length === 0 && (
          <TableRow className="hover:bg-transparent"><TableCell colSpan={6}><PanelEmpty title="Nothing here" detail="No items match this filter." /></TableCell></TableRow>
        )}
        {obligations.map((obligation) => {
          const amount = Number(obligation.amountMinor);
          const settledShare = amount > 0 ? ((amount - Number(obligation.outstandingMinor)) / amount) * 100 : 0;
          const isSettled = obligation.outstandingMinor === "0";
          return (
            <TableRow key={obligation.id}>
              <TableCell className="px-4 py-3 leading-tight">
                <p className="font-medium">{obligation.connection.label}</p>
                <Link href="/transfers" className="mt-0.5 block font-mono text-xs text-muted-foreground hover:text-foreground">{obligation.transfer.reference}</Link>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-2"><span className={`size-1.5 rounded-full ${SIDE[obligation.side].tone}`} />{SIDE[obligation.side].label}</span>
              </TableCell>
              <TableCell className="px-4 text-right tabular-nums">
                {formatMinor(obligation.amountMinor, obligation.currency)} <span className="text-muted-foreground">{obligation.currency}</span>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${settledShare}%` }} />
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{Math.round(settledShare)}%</span>
                </span>
              </TableCell>
              <TableCell className={`px-4 text-right tabular-nums ${isSettled ? "text-muted-foreground" : ""}`}>
                {formatMinor(obligation.outstandingMinor, obligation.currency)}
              </TableCell>
              <TableCell className="px-4"><DueLabel dueOn={obligation.dueOn} isSettled={isSettled} /></TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { TransferStatusLabel } from "@/components/transfer/transfer-status";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { RecentTransfer } from "@/features/overview/overview.types";
import { initialsOf } from "@/lib/initials";

const HEAD = "h-9 px-4 font-normal text-muted-foreground tracking-wide";

export function RecentTransfers({ transfers }: { transfers: RecentTransfer[] }) {
  return (
    <section className="min-w-0">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-medium">Recent transfers</h2>
        <Link href="/transfers" className="flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
          View all
          <ArrowRightIcon className="size-3.5" />
        </Link>
      </div>
      <Card className="gap-0 py-0">
        <Table className="text-[13px]">
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className={HEAD}>Customer</TableHead>
              <TableHead className={`${HEAD} text-right`}>Amount</TableHead>
              <TableHead className={HEAD}>Status</TableHead>
              <TableHead className={HEAD}>Reference</TableHead>
              <TableHead className={HEAD}>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transfers.map((transfer) => (
              <TableRow key={transfer.reference}>
                <TableCell className="px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-xs font-medium">
                        {initialsOf(transfer.customer)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <p className="font-medium">{transfer.customer}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{transfer.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {transfer.amount} <span className="text-muted-foreground">{transfer.currency}</span>
                </TableCell>
                <TableCell className="px-4"><TransferStatusLabel status={transfer.status} /></TableCell>
                <TableCell className="px-4 font-mono text-xs text-muted-foreground">{transfer.reference}</TableCell>
                <TableCell className="px-4 text-muted-foreground tabular-nums">{transfer.createdAt}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}

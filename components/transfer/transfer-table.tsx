import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { customerName } from "@/features/customer/customer.labels";
import type { TransferRow } from "@/features/transfer/transfer.types";
import { formatDay, formatTime } from "@/lib/date";
import { initialsOf } from "@/lib/initials";
import { formatMinor } from "@/lib/money";
import { TransferStatusLabel } from "./transfer-status";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

function Amount({ minor, currency }: { minor: string; currency: string }) {
  return (
    <>
      {formatMinor(minor, currency)} <span className="text-muted-foreground">{currency}</span>
    </>
  );
}

interface TransferTableProps {
  rows: TransferRow[];
  onOpen: (row: TransferRow) => void;
}

export function TransferTable({ rows, onOpen }: TransferTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Customer</TableHead>
          <TableHead className={`${HEAD} text-right`}>Sent</TableHead>
          <TableHead className={`${HEAD} text-right`}>Received</TableHead>
          <TableHead className={HEAD}>Status</TableHead>
          <TableHead className={HEAD}>Reference</TableHead>
          <TableHead className={HEAD}>Created</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={6}>
              <PanelEmpty title="No transfers match" detail="Try another status, a wider date range, or the full 12-character reference." />
            </TableCell>
          </TableRow>
        )}
        {rows.map((row) => (
          <TableRow key={row.id} className="relative">
            <TableCell className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="text-xs font-medium">
                    {initialsOf(customerName(row.customer))}
                  </AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  {/* Stretched over the row, so the whole row opens the record. */}
                  <button
                    type="button"
                    onClick={() => onOpen(row)}
                    className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                  >
                    {customerName(row.customer)}
                  </button>
                  <p className="mt-0.5 text-xs text-muted-foreground">to {row.beneficiaryName}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="px-4 text-right tabular-nums"><Amount minor={row.sendAmountMinor} currency={row.sendCurrency} /></TableCell>
            <TableCell className="px-4 text-right tabular-nums"><Amount minor={row.receiveAmountMinor} currency={row.receiveCurrency} /></TableCell>
            <TableCell className="px-4"><TransferStatusLabel status={row.status} /></TableCell>
            <TableCell className="px-4 font-mono text-xs text-muted-foreground">{row.reference}</TableCell>
            <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(row.createdAt)}, {formatTime(row.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

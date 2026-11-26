import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { KYC_STATUS } from "@/features/customer/customer.labels";
import type { CustomerRow } from "@/features/customer/customer.types";
import { formatDay } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

interface CustomerTableProps {
  rows: CustomerRow[];
  onOpen: (row: CustomerRow) => void;
}

export function CustomerTable({ rows, onOpen }: CustomerTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Customer</TableHead>
          <TableHead className={HEAD}>KYC</TableHead>
          <TableHead className={`${HEAD} text-right`}>Transfers</TableHead>
          <TableHead className={`${HEAD} text-right`}>Beneficiaries</TableHead>
          <TableHead className={HEAD}>Last transfer</TableHead>
          <TableHead className={HEAD}>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={6}><PanelEmpty title="No customers match" detail="Try another KYC status or search." /></TableCell>
          </TableRow>
        )}
        {rows.map((row) => (
          <TableRow key={row.id} className="relative">
            <TableCell className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar><AvatarFallback className="text-xs font-medium">{initialsOf(row.legalName)}</AvatarFallback></Avatar>
                <div className="leading-tight">
                  <p className="flex items-center gap-2">
                    {/* Stretched over the row, so the whole row opens the record. */}
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    >
                      {row.legalName}
                    </button>
                    {row.status === "SUSPENDED" && (
                      <span className="rounded-md bg-critical px-1.5 text-[11px] leading-5 text-critical-foreground">Suspended</span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{row.email}</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="px-4">
              <span className="flex items-center gap-2">
                <span className={`size-1.5 rounded-full ${KYC_STATUS[row.kycStatus].dot}`} />
                {KYC_STATUS[row.kycStatus].label}
              </span>
            </TableCell>
            <TableCell className="px-4 text-right tabular-nums">{row.transferCount}</TableCell>
            <TableCell className="px-4 text-right tabular-nums">{row.beneficiaryCount}</TableCell>
            <TableCell className="px-4 text-muted-foreground tabular-nums">{row.lastTransferAt ? formatDay(row.lastTransferAt) : "Never"}</TableCell>
            <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(row.createdAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

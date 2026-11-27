import { PanelEmpty } from "@/components/panel-empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SettlementPayment } from "@/features/settlement/settlement.types";
import { formatDay } from "@/lib/date";
import { formatMinor } from "@/lib/money";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

export function PaymentTable({ payments }: { payments: SettlementPayment[] }) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Value date</TableHead>
          <TableHead className={HEAD}>Partner</TableHead>
          <TableHead className={HEAD}>Direction</TableHead>
          <TableHead className={`${HEAD} text-right`}>Amount</TableHead>
          <TableHead className={`${HEAD} text-right`}>Items settled</TableHead>
          <TableHead className={`${HEAD} text-right`}>Unmatched</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.length === 0 && (
          <TableRow className="hover:bg-transparent"><TableCell colSpan={6}><PanelEmpty title="No payments yet" detail="Recorded settlements appear here." /></TableCell></TableRow>
        )}
        {payments.map((payment) => (
          <TableRow key={payment.id}>
            <TableCell className="px-4 py-3 tabular-nums">{formatDay(`${payment.valueDate}T00:00:00Z`)}</TableCell>
            <TableCell className="px-4 leading-tight">
              <p className="font-medium">{payment.connection.label}</p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">{payment.reference}</p>
            </TableCell>
            <TableCell className="px-4">{payment.side === "RECEIVABLE" ? "Received from partner" : "Paid to partner"}</TableCell>
            <TableCell className="px-4 text-right tabular-nums">
              {formatMinor(payment.amountMinor, payment.currency)} <span className="text-muted-foreground">{payment.currency}</span>
            </TableCell>
            <TableCell className="px-4 text-right tabular-nums">{payment.settledCount}</TableCell>
            <TableCell className="px-4 text-right tabular-nums">
              {payment.unallocatedMinor === "0" ? (
                <span className="text-muted-foreground">None</span>
              ) : (
                <span className="rounded-md bg-warning px-1.5 py-0.5 text-warning-foreground">{formatMinor(payment.unallocatedMinor, payment.currency)}</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

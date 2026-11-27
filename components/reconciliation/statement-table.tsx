import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PartnerStatement } from "@/features/reconciliation/reconciliation.types";
import { formatDay, formatTime } from "@/lib/date";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

interface StatementTableProps {
  statements: PartnerStatement[];
  onOpen: (statement: PartnerStatement) => void;
}

export function StatementTable({ statements, onOpen }: StatementTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Partner</TableHead>
          <TableHead className={HEAD}>Period</TableHead>
          <TableHead className={`${HEAD} text-right`}>Lines</TableHead>
          <TableHead className={HEAD}>Open cases</TableHead>
          <TableHead className={HEAD}>Checked</TableHead>
          <TableHead className={HEAD}>Checksum</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {statements.map((statement) => (
          <TableRow key={statement.id} className="relative">
            <TableCell className="px-4 py-3">
              {/* Stretched over the row, so the whole row opens the statement. */}
              <button
                type="button"
                onClick={() => onOpen(statement)}
                className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
              >
                {statement.connection.label}
              </button>
            </TableCell>
            <TableCell className="px-4 tabular-nums">{formatDay(statement.periodStart)}</TableCell>
            <TableCell className="px-4 text-right tabular-nums">{statement.lineCount.toLocaleString("en-GB")}</TableCell>
            <TableCell className="px-4">
              {statement.openCaseCount > 0 ? (
                <span className="rounded-full bg-warning px-2 py-0.5 text-xs text-warning-foreground tabular-nums">{statement.openCaseCount} open</span>
              ) : (
                <span className="flex items-center gap-2 text-muted-foreground"><span className="size-1.5 rounded-full bg-emerald-500" />All matched</span>
              )}
            </TableCell>
            <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(statement.importedAt)} {formatTime(statement.importedAt)}</TableCell>
            <TableCell className="px-4 font-mono text-xs text-muted-foreground">{statement.checksum.slice(0, 12)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

import Link from "next/link";

import { PanelEmpty } from "@/components/panel-empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BUREAU_STANDING } from "@/features/bureau/bureau.labels";
import { bureauStanding } from "@/features/bureau/bureau.rules";
import type { Bureau } from "@/features/bureau/bureau.types";
import { KYB_STATUS } from "@/features/kyb/kyb.labels";
import { formatDay } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

export function BureauTable({ rows }: { rows: Bureau[] }) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Bureau</TableHead>
          <TableHead className={HEAD}>Where it stands</TableHead>
          <TableHead className={HEAD}>Verification</TableHead>
          <TableHead className={HEAD}>Joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={4}><PanelEmpty title="No bureaus match" detail="Try another name or filter." /></TableCell>
          </TableRow>
        )}
        {rows.map((bureau) => {
          const standing = BUREAU_STANDING[bureauStanding(bureau)];
          return (
            <TableRow key={bureau.id} className="relative">
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[11px] font-semibold">{initialsOf(bureau.name)}</span>
                  <div className="leading-tight">
                    {/* Stretched over the row, so the whole row opens the bureau. */}
                    <Link href={`/platform/bureaus/${bureau.id}`} className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset">
                      {bureau.name}
                    </Link>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">{bureau.slug}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${standing.dot}`} />{standing.label}</span>
              </TableCell>
              <TableCell className="px-4 text-muted-foreground">{KYB_STATUS[bureau.kybStatus].label}</TableCell>
              <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(bureau.createdAt)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

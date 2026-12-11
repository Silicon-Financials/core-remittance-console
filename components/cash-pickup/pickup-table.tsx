"use client";

import { useState } from "react";

import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ID_TYPE, PICKUP_STATUS } from "@/features/cash-pickup/cash-pickup.labels";
import { hoursOpen, isStaleClaim } from "@/features/cash-pickup/cash-pickup.rules";
import type { PickupRow } from "@/features/cash-pickup/cash-pickup.types";
import { formatDay, formatTime } from "@/lib/date";
import { initialsOf } from "@/lib/initials";
import { formatMinor } from "@/lib/money";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

interface PickupTableProps {
  rows: PickupRow[];
  onOpen: (row: PickupRow) => void;
}

export function PickupTable({ rows, onOpen }: PickupTableProps) {
  // Read once per mount: the badge is a hint, not a timer.
  const [now] = useState(() => Date.now());

  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Beneficiary</TableHead>
          <TableHead className={`${HEAD} text-right`}>Amount</TableHead>
          <TableHead className={HEAD}>Status</TableHead>
          <TableHead className={HEAD}>Branch</TableHead>
          <TableHead className={HEAD}>Claimed by</TableHead>
          <TableHead className={HEAD}>Reference</TableHead>
          <TableHead className={HEAD}>Claimed</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={7}><PanelEmpty title="No pickups match" detail="Try another status or branch." /></TableCell>
          </TableRow>
        )}
        {rows.map((row) => (
          <TableRow key={row.id} className="relative">
            <TableCell className="px-4 py-3">
              <div className="flex items-center gap-3">
                <Avatar><AvatarFallback className="text-xs font-medium">{initialsOf(row.beneficiaryName)}</AvatarFallback></Avatar>
                <div className="leading-tight">
                  {/* Stretched over the row, so the whole row opens the record. */}
                  <button
                    type="button"
                    onClick={() => onOpen(row)}
                    className="font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                  >
                    {row.beneficiaryName}
                  </button>
                  <p className="mt-0.5 text-xs text-muted-foreground">{ID_TYPE[row.idType]} checked</p>
                </div>
              </div>
            </TableCell>
            <TableCell className="px-4 text-right tabular-nums">
              {formatMinor(row.amountMinor, row.currency)} <span className="text-muted-foreground">{row.currency}</span>
            </TableCell>
            <TableCell className="px-4">
              <span className="flex items-center gap-2">
                <span className={`size-1.5 rounded-full ${PICKUP_STATUS[row.status].dot}`} />
                {PICKUP_STATUS[row.status].label}
                {isStaleClaim(row, now) && (
                  <span className="rounded-md bg-warning px-1.5 text-xs leading-5 text-warning-foreground">{hoursOpen(row, now)}h open</span>
                )}
              </span>
            </TableCell>
            <TableCell className="px-4">{row.branch.name}</TableCell>
            <TableCell className="px-4">{row.claimedBy.name}</TableCell>
            <TableCell className="px-4 font-mono text-xs text-muted-foreground">{row.reference}</TableCell>
            <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(row.claimedAt)}, {formatTime(row.claimedAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
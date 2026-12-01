import { BotIcon, BuildingIcon, UserIcon } from "lucide-react";

import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AUDIT_AREA } from "@/features/audit/audit.labels";
import { actorLabel, describeEvent } from "@/features/audit/audit.rules";
import type { AuditEvent } from "@/features/audit/audit.types";
import { formatDay, formatTime } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

/** A person's initials, or an icon for Gomindz, the system or a customer acting for themselves. */
function ActorMark({ event }: { event: AuditEvent }) {
  if (event.actorName) {
    return <Avatar className="size-7"><AvatarFallback className="text-[11px] font-medium">{initialsOf(event.actorName)}</AvatarFallback></Avatar>;
  }
  let Icon = UserIcon;
  if (event.actorType === "SYSTEM") Icon = BotIcon;
  if (event.actorType === "PLATFORM_ADMIN" || event.actorType === "CLI") Icon = BuildingIcon;
  return <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground"><Icon className="size-3.5" /></span>;
}

interface AuditTableProps {
  rows: AuditEvent[];
  /** Adds a Bureau column; a platform-wide record shows "Platform". */
  showBureau?: boolean;
  onOpen: (event: AuditEvent) => void;
}

export function AuditTable({ rows, showBureau = false, onOpen }: AuditTableProps) {
  const columnCount = showBureau ? 5 : 4;
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>What happened</TableHead>
          <TableHead className={HEAD}>Who</TableHead>
          {showBureau && <TableHead className={HEAD}>Bureau</TableHead>}
          <TableHead className={HEAD}>Area</TableHead>
          <TableHead className={HEAD}>When</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columnCount}>
              <PanelEmpty title="Nothing matches" detail="Try another person or area, or clear the filters." />
            </TableCell>
          </TableRow>
        )}
        {rows.map((event) => {
          const action = describeEvent(event);
          const area = AUDIT_AREA[action.area];
          return (
            <TableRow key={event.id} className="relative">
              <TableCell className="px-4 py-3">
                <div className="leading-tight">
                  {/* Stretched over the row, so the whole row opens the event. */}
                  <button
                    type="button"
                    onClick={() => onOpen(event)}
                    className="flex items-center gap-2 text-start font-medium outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                  >
                    {action.label}
                    {action.isSensitive && <span className="rounded-full bg-warning px-1.5 py-0.5 text-[10px] font-medium text-warning-foreground">Sensitive</span>}
                  </button>
                  {event.reason && <p className="mt-0.5 max-w-md truncate text-xs text-muted-foreground">“{event.reason}”</p>}
                </div>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-2"><ActorMark event={event} />{actorLabel(event)}</span>
              </TableCell>
              {showBureau && <TableCell className="px-4">{event.tenantName ?? <span className="text-muted-foreground">Platform</span>}</TableCell>}
              <TableCell className="px-4">
                <span className="flex items-center gap-1.5 text-muted-foreground"><span className={`size-1.5 rounded-full ${area.dot}`} />{area.label}</span>
              </TableCell>
              <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(event.occurredAt)}, {formatTime(event.occurredAt)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

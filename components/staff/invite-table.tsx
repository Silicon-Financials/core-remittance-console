import { MailIcon, MoreHorizontalIcon } from "lucide-react";

import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { INVITE_STATE, ROLE_FILTER } from "@/features/staff/staff.labels";
import { daysLeft, inviteState } from "@/features/staff/staff.rules";
import type { InviteState, StaffInvitation } from "@/features/staff/staff.types";
import { formatDay } from "@/lib/date";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

// The line under each status says what happens next, or what to do about it.
const nextStep = (state: InviteState, invitation: StaffInvitation, now: number) => {
  if (state === "WAITING") {
    const days = daysLeft(invitation, now);
    return `Link works for ${days} more ${days === 1 ? "day" : "days"}`;
  }
  if (state === "SENDING") return "Resend is available in a minute";
  return "Resend for a fresh link";
};

interface InviteTableProps {
  rows: StaffInvitation[];
  now: number;
  onResend: (invitation: StaffInvitation) => void;
  onCancel: (invitation: StaffInvitation) => void;
}

export function InviteTable({ rows, now, onResend, onCancel }: InviteTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Email</TableHead>
          <TableHead className={HEAD}>Role</TableHead>
          <TableHead className={HEAD}>Status</TableHead>
          <TableHead className={HEAD}>Invited</TableHead>
          <TableHead className={`${HEAD} w-12`}><span className="sr-only">Actions</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={5}>
              <PanelEmpty title="No open invitations" detail="Invite someone and they’ll show here until they join." />
            </TableCell>
          </TableRow>
        )}
        {rows.map((invitation) => {
          const state = inviteState(invitation, now);
          const status = INVITE_STATE[state];
          const role = ROLE_FILTER[invitation.role];
          return (
            <TableRow key={invitation.id}>
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full border border-dashed text-muted-foreground"><MailIcon className="size-3.5" /></span>
                  <span className="font-medium">{invitation.email}</span>
                </div>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${role.dot}`} />{role.label}</span>
              </TableCell>
              <TableCell className="px-4 leading-tight">
                <span className={`flex items-center gap-1.5 ${status.isProblem ? "text-warning-foreground" : ""}`}>
                  <span className={`size-1.5 rounded-full ${status.dot}`} />{status.label}
                </span>
                <span className="mt-0.5 block ps-3 text-xs text-muted-foreground">{nextStep(state, invitation, now)}</span>
              </TableCell>
              <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(invitation.createdAt)}</TableCell>
              <TableCell className="px-2 text-end">
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${invitation.email}`} className="text-muted-foreground" />}>
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem disabled={state === "SENDING"} onClick={() => onResend(invitation)}>Resend invitation</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={() => onCancel(invitation)}>Cancel invitation</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

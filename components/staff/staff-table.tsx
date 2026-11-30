import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Branch } from "@/features/branch/branch.types";
import { ROLE_FILTER } from "@/features/staff/staff.labels";
import { isOnlyAdmin } from "@/features/staff/staff.rules";
import type { StaffChange, StaffMember } from "@/features/staff/staff.types";
import { formatDay } from "@/lib/date";
import { initialsOf } from "@/lib/initials";
import { StaffMenu } from "./staff-menu";

const HEAD = "h-11 px-4 font-normal tracking-wide text-muted-foreground";

interface StaffTableProps {
  rows: StaffMember[];
  /** Everyone, not just this page: the only-admin check needs the whole bureau. */
  staff: StaffMember[];
  branches: Branch[];
  currentEmail: string;
  onChange: (change: StaffChange) => void;
}

export function StaffTable({ rows, staff, branches, currentEmail, onChange }: StaffTableProps) {
  return (
    <Table className="text-[13px]">
      <TableHeader>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableHead className={HEAD}>Name</TableHead>
          <TableHead className={HEAD}>Role</TableHead>
          <TableHead className={HEAD}>Branch</TableHead>
          <TableHead className={HEAD}>Joined</TableHead>
          <TableHead className={`${HEAD} w-12`}><span className="sr-only">Actions</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={5}>
              <PanelEmpty title="No one matches" detail="Try another name or role." />
            </TableCell>
          </TableRow>
        )}
        {rows.map((member) => {
          const role = ROLE_FILTER[member.role];
          const isYou = member.user.email === currentEmail;
          return (
            <TableRow key={member.id}>
              <TableCell className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar><AvatarFallback className="text-xs font-medium">{initialsOf(member.user.name)}</AvatarFallback></Avatar>
                  <div className="leading-tight">
                    <p className="font-medium">
                      {member.user.name}
                      {isYou && <span className="ms-2 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-normal text-muted-foreground">You</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{member.user.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="px-4">
                <span className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${role.dot}`} />{role.label}</span>
              </TableCell>
              <TableCell className="px-4">
                {member.branch && (
                  <span className="flex items-center gap-2">
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px]">{member.branch.code}</span>{member.branch.name}
                  </span>
                )}
                {!member.branch && member.role === "OPERATIONS" && <span className="text-warning-foreground">No branch, so can’t pay out cash</span>}
                {!member.branch && member.role !== "OPERATIONS" && <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="px-4 text-muted-foreground tabular-nums">{formatDay(member.createdAt)}</TableCell>
              <TableCell className="px-2 text-end">
                <StaffMenu member={member} branches={branches} isOnlyAdmin={isOnlyAdmin(member, staff)} onChange={onChange} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

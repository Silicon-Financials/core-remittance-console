"use client";

import { MoreHorizontalIcon } from "lucide-react";

import type { TenantRole } from "@/components/app-shell/shell.types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Branch } from "@/features/branch/branch.types";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import type { StaffChange, StaffMember } from "@/features/staff/staff.types";

const NO_BRANCH = "none";

interface StaffMenuProps {
  member: StaffMember;
  branches: Branch[];
  /** The bureau's only admin can't lose the role or be removed. */
  isOnlyAdmin: boolean;
  onChange: (change: StaffChange) => void;
}

export function StaffMenu({ member, branches, isOnlyAdmin, onChange }: StaffMenuProps) {
  const changeRole = (role: TenantRole) => {
    if (role !== member.role) onChange({ kind: "ROLE", member, role });
  };

  const changeBranch = (value: string) => {
    const branchId = value === NO_BRANCH ? null : value;
    if (branchId !== (member.branch?.id ?? null)) onChange({ kind: "BRANCH", member, branchId });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${member.user.name}`} className="text-muted-foreground" />}>
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={isOnlyAdmin}>Change role</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-40">
            <DropdownMenuRadioGroup value={member.role} onValueChange={(value) => changeRole(value as TenantRole)}>
              {Object.entries(ROLE_LABEL).map(([role, label]) => <DropdownMenuRadioItem key={role} value={role} closeOnClick>{label}</DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        {member.role === "OPERATIONS" && (
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Change branch</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-52">
              <DropdownMenuRadioGroup value={member.branch?.id ?? NO_BRANCH} onValueChange={(value) => changeBranch(String(value))}>
                {branches.map((branch) => (
                  <DropdownMenuRadioItem key={branch.id} value={branch.id} closeOnClick>
                    {branch.name}
                    {branch.status === "DISABLED" && <span className="ms-auto text-xs text-muted-foreground">Paused</span>}
                  </DropdownMenuRadioItem>
                ))}
                <DropdownMenuRadioItem value={NO_BRANCH} closeOnClick>No branch</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={isOnlyAdmin} onClick={() => onChange({ kind: "REMOVE", member })}>
          Remove from bureau
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

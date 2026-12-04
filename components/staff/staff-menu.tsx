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
import type { BranchPicker } from "@/features/branch/branch.types";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import type { StaffChange, StaffMember } from "@/features/staff/staff.types";

const NO_BRANCH = "none";

interface StaffMenuProps {
  member: StaffMember;
  branchPicker: BranchPicker;
  onChange: (change: StaffChange) => void;
}

// Nothing here guards the bureau's last admin: the API refuses that change and says why.
export function StaffMenu({ member, branchPicker, onChange }: StaffMenuProps) {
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
          <DropdownMenuSubTrigger>Change role</DropdownMenuSubTrigger>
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
                {branchPicker.branches.map((branch) => (
                  <DropdownMenuRadioItem key={branch.id} value={branch.id} closeOnClick>
                    {branch.name}
                    {branch.status === "DISABLED" && <span className="ms-auto text-xs text-muted-foreground">Paused</span>}
                  </DropdownMenuRadioItem>
                ))}
                <DropdownMenuRadioItem value={NO_BRANCH} closeOnClick>No branch</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              {branchPicker.hasMore && (
                <DropdownMenuItem closeOnClick={false} disabled={branchPicker.isLoadingMore} onClick={branchPicker.onLoadMore}>
                  {branchPicker.isLoadingMore ? "Loading…" : "Load more branches"}
                </DropdownMenuItem>
              )}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onChange({ kind: "REMOVE", member })}>
          Remove from bureau
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

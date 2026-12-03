"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDownIcon } from "lucide-react";

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { ROLE_LABEL } from "@/features/staff/staff.labels";
import { useConsoleWorkspace } from "@/features/workspace/workspace.hooks";

const PLATFORM_VALUE = "platform";

export function WorkspaceSwitcher() {
  const router = useRouter();
  const {
    workspace, isPlatformAdmin, memberships, bureau, selectBureau,
    hasMoreMemberships, isLoadingMoreMemberships, loadMoreMemberships,
  } = useConsoleWorkspace();

  const isPlatform = workspace === "platform";
  let name = "Gomindz";
  let detail = "Platform";
  let value = PLATFORM_VALUE;
  if (!isPlatform && bureau) {
    name = bureau.tenantName;
    detail = ROLE_LABEL[bureau.role];
    value = bureau.tenantId;
  }

  const change = (next: string) => {
    if (next === PLATFORM_VALUE) {
      router.push("/platform/bureaus");
      return;
    }
    selectBureau(next);
    // A platform page has no bureau equivalent. On a bureau page WorkspaceGate re-checks the new role.
    if (isPlatform) router.push("/overview");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="h-10 px-1.5" />}>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-card text-xs font-semibold">
          {name.charAt(0)}
        </span>
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-sm font-medium">{name}</span>
          <span className="truncate text-xs text-muted-foreground">{detail}</span>
        </span>
        <ChevronsUpDownIcon className="size-3.5! text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuRadioGroup value={value} onValueChange={change}>
          {memberships.map((membership) => (
            <DropdownMenuRadioItem key={membership.tenantId} value={membership.tenantId}>{membership.tenantName}</DropdownMenuRadioItem>
          ))}
          {isPlatformAdmin && <DropdownMenuRadioItem value={PLATFORM_VALUE}>Gomindz platform</DropdownMenuRadioItem>}
        </DropdownMenuRadioGroup>
        {hasMoreMemberships && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem closeOnClick={false} disabled={isLoadingMoreMemberships} onClick={loadMoreMemberships}>
              {isLoadingMoreMemberships ? "Loading…" : "Load more bureaus"}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDownIcon } from "lucide-react";

import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { SAMPLE_SESSION } from "./sample-session";
import type { TenantRole } from "./shell.types";
import { useWorkspace } from "./use-workspace";

const ROLE_LABEL: Record<TenantRole, string> = {
  ADMIN: "Admin",
  COMPLIANCE: "Compliance",
  OPERATIONS: "Operations",
  FINANCE: "Finance",
};

export function WorkspaceSwitcher() {
  const workspace = useWorkspace();
  const router = useRouter();
  const { bureau, isPlatformAdmin } = SAMPLE_SESSION;

  const isPlatform = workspace === "platform";
  const name = isPlatform ? "Gomindz" : bureau.name;
  const detail = isPlatform ? "Platform" : ROLE_LABEL[bureau.role];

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
        <DropdownMenuRadioGroup
          value={workspace}
          onValueChange={(next) => router.push(next === "platform" ? "/platform/bureaus" : "/overview")}
        >
          <DropdownMenuRadioItem value="bureau">{bureau.name}</DropdownMenuRadioItem>
          {isPlatformAdmin && <DropdownMenuRadioItem value="platform">Gomindz platform</DropdownMenuRadioItem>}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

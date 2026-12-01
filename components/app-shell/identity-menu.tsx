import Link from "next/link";
import { LogOutIcon, UserCogIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SAMPLE_SESSION } from "./sample-session";

export function IdentityMenu() {
  const { user } = SAMPLE_SESSION;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label="Account" className="h-9 gap-2 px-1.5" />}>
        <Avatar size="sm">
          <AvatarFallback className="bg-primary text-[10px] font-semibold text-primary-foreground">{user.initials}</AvatarFallback>
        </Avatar>
        <span className="flex max-w-40 min-w-0 flex-col text-start max-lg:hidden">
          <span className="truncate text-[12px] leading-tight font-medium">{user.name}</span>
          <span className="truncate text-[11px] leading-tight font-normal text-muted-foreground">{user.email}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem render={<Link href="/account" />}>
          <UserCogIcon />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* Enabled with the auth slice. */}
        <DropdownMenuItem disabled>
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { SearchIcon } from "lucide-react";

import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { IdentityMenu } from "./identity-menu";
import { navSectionsFor } from "./nav-items";
import { SAMPLE_SESSION } from "./sample-session";
import { useShellStore } from "./shell.store";
import { useWorkspace } from "./use-workspace";

export function Topbar() {
  const pathname = usePathname();
  const workspace = useWorkspace();
  const setSearchOpen = useShellStore((state) => state.setSearchOpen);
  const { bureau } = SAMPLE_SESSION;

  const items = navSectionsFor(workspace, bureau.role).flatMap((section) => section.items);
  const current = items.find((item) => item.href && pathname.startsWith(item.href));
  // The account page is reached from the identity menu, not the sidebar, so it isn't a nav item.
  let pageTitle = current?.title;
  if (pathname.startsWith("/account")) pageTitle = "Account settings";

  return (
    <header className="flex h-topbar shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ms-1.5 text-muted-foreground" />
      <Breadcrumb className="min-w-0">
        <BreadcrumbList className="flex-nowrap text-[13px] sm:gap-1.5">
          <BreadcrumbItem className="max-sm:hidden">
            {workspace === "platform" ? "Platform" : bureau.name}
          </BreadcrumbItem>
          <BreadcrumbSeparator className="max-sm:hidden" />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">{pageTitle}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ms-auto flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          aria-label="Search pages"
          onClick={() => setSearchOpen(true)}
          className="w-52 justify-start text-xs font-normal text-muted-foreground max-md:size-7 max-md:justify-center max-md:px-0"
        >
          <SearchIcon />
          <span className="max-md:hidden">Search pages</span>
          <kbd className="ms-auto font-sans text-[11px] max-md:hidden">⌘K</kbd>
        </Button>
        <ThemeSwitcher />
        <Separator orientation="vertical" className="mx-1 h-5 self-center!" />
        <IdentityMenu />
      </div>
    </header>
  );
}

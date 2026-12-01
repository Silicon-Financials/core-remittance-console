"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRightIcon } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import type { NavItem, NavSection as NavSectionType } from "./nav-items";

const ROW = "h-8 px-1.5 text-sm [&_svg]:size-[18px] [&_svg]:text-muted-foreground data-active:[&_svg]:text-current group-data-[collapsible=icon]:size-7! group-data-[collapsible=icon]:p-[5px]!";

function NavRow({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const Icon = item.icon;

  if (!item.href) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton aria-disabled tabIndex={-1} className={`${ROW} text-muted-foreground aria-disabled:opacity-100`}>
          <Icon />
          <span>{item.title}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={pathname.startsWith(item.href)}
        tooltip={item.title}
        className={ROW}
        render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
      >
        <Icon />
        <span>{item.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function NavSection({ section }: { section: NavSectionType }) {
  const { state, isMobile } = useSidebar();
  // Every group starts open; one stays closed only after someone closes it.
  const [isOpen, setOpen] = useState(true);

  // The icon rail has no labels to reopen a closed group from.
  const isRail = state === "collapsed" && !isMobile;
  const rows = (
    <SidebarMenu className="gap-0.5">
      {section.items.map((item) => <NavRow key={item.title} item={item} />)}
    </SidebarMenu>
  );

  if (!section.label) return <SidebarGroup className="p-0">{rows}</SidebarGroup>;

  return (
    <Collapsible open={isOpen || isRail} onOpenChange={setOpen} className="group/section">
      <SidebarGroup className="p-0 pt-3">
        <SidebarGroupLabel
          render={<CollapsibleTrigger />}
          className="h-7 gap-1 px-1.5 text-xs text-muted-foreground hover:text-sidebar-foreground"
        >
          {section.label}
          <ChevronRightIcon className="size-3! transition-transform group-data-open/section:rotate-90" />
        </SidebarGroupLabel>
        <CollapsibleContent>{rows}</CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

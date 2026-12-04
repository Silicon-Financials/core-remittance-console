"use client";

import { Suspense } from "react";

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { useConsoleWorkspace } from "@/features/workspace/workspace.hooks";
import { KybMeter } from "./kyb-meter";
import { navSectionsFor } from "./nav-items";
import { NavSection } from "./nav-section";
import { WorkspaceSwitcher } from "./workspace-switcher";

// Reads the URL for the workspace, so on a dynamic route it renders at request time.
function SidebarBody() {
  const { workspace, bureau } = useConsoleWorkspace();

  return (
    <>
      <SidebarHeader className="px-3 pt-3 pb-2 md:px-1 md:pt-1">
        <WorkspaceSwitcher />
      </SidebarHeader>
      <SidebarContent className="px-3 pb-3 md:px-1">
        {navSectionsFor(workspace, bureau?.role ?? null).map((section) => (
          <NavSection key={`${workspace}-${section.label ?? "top"}`} section={section} />
        ))}
      </SidebarContent>
      {workspace === "bureau" && (
        <SidebarFooter className="px-3 pb-3 md:px-1">
          <KybMeter />
        </SidebarFooter>
      )}
    </>
  );
}

// The frame stays outside Suspense: it swaps to a drawer on phones after mounting, and a late-hydrating
// boundary would see that swap and no longer match the server's markup.
export function AppSidebar() {
  return (
    <Sidebar variant="inset" collapsible="icon">
      <Suspense fallback={null}>
        <SidebarBody />
      </Suspense>
      <SidebarRail />
    </Sidebar>
  );
}

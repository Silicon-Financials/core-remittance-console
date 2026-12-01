"use client";

import { Suspense } from "react";

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { KybMeter } from "./kyb-meter";
import { navSectionsFor } from "./nav-items";
import { NavSection } from "./nav-section";
import { SAMPLE_SESSION } from "./sample-session";
import { useWorkspace } from "./use-workspace";
import { WorkspaceSwitcher } from "./workspace-switcher";

// Reads the URL for the workspace, so on a dynamic route it renders at request time.
function SidebarBody() {
  const workspace = useWorkspace();
  const { bureau } = SAMPLE_SESSION;
  const showKyb = workspace === "bureau" && bureau.role === "ADMIN" && bureau.kybStatus !== "APPROVED";

  return (
    <>
      <SidebarHeader className="px-3 pt-3 pb-2 md:px-1 md:pt-1">
        <WorkspaceSwitcher />
      </SidebarHeader>
      <SidebarContent className="px-3 pb-3 md:px-1">
        {navSectionsFor(workspace, bureau.role).map((section) => (
          <NavSection key={`${workspace}-${section.label ?? "top"}`} section={section} />
        ))}
      </SidebarContent>
      {showKyb && (
        <SidebarFooter className="px-3 pt-2 pb-3 md:px-1 md:pb-1">
          <KybMeter completed={bureau.kybCompleted} />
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

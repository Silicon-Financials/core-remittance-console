import type { CSSProperties, ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SearchDialog } from "./search-dialog";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "var(--spacing-sidebar)" } as CSSProperties}>
      <AppSidebar />
      <SidebarInset className="bg-card dark:bg-background min-w-0 overflow-hidden md:h-[calc(100svh-1rem)] md:border md:shadow-none!">
        <Topbar />
        <div className="@container/shell min-h-0 flex-1 overflow-y-auto bg-muted/40 p-4 dark:bg-transparent">{children}</div>
      </SidebarInset>
      <SearchDialog />
    </SidebarProvider>
  );
}

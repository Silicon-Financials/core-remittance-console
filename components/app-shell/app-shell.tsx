import { Suspense, type CSSProperties, type ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { BureauScope } from "./bureau-scope";
import { SearchDialog } from "./search-dialog";
import { Topbar } from "./topbar";

// The sidebar, top bar and search read the URL. With cacheComponents, a dynamic route (a record's own
// page) renders them at request time, so each waits in a Suspense boundary that holds its space meanwhile.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "var(--spacing-sidebar)" } as CSSProperties}>
      {/* Suspends inside itself: its frame must hydrate with the provider (see app-sidebar.tsx). */}
      <AppSidebar />
      <SidebarInset className="bg-card dark:bg-background min-w-0 overflow-hidden md:h-[calc(100svh-1rem)] md:border md:shadow-none!">
        <Suspense fallback={<div className="h-topbar shrink-0 border-b" />}>
          <Topbar />
        </Suspense>
        <div className="@container/shell min-h-0 flex-1 overflow-y-auto bg-muted/40 p-4 dark:bg-transparent">
          {/* Reads the URL too, but only ever renders behind WorkspaceGate's own boundary. */}
          <BureauScope>{children}</BureauScope>
        </div>
      </SidebarInset>
      {/* Also reads the URL, for the workspace; it renders nothing until opened, so no fallback. */}
      <Suspense fallback={null}>
        <SearchDialog />
      </Suspense>
    </SidebarProvider>
  );
}

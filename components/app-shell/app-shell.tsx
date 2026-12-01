import { Suspense, type CSSProperties, type ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { SearchDialog } from "./search-dialog";
import { Topbar } from "./topbar";

// The sidebar and top bar read the URL. With cacheComponents, a dynamic route (a record's own page)
// renders them at request time, so each waits in a Suspense boundary that holds its space meanwhile.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "var(--spacing-sidebar)" } as CSSProperties}>
      <Suspense fallback={<div className="hidden w-(--sidebar-width) shrink-0 md:block" />}>
        <AppSidebar />
      </Suspense>
      <SidebarInset className="bg-card dark:bg-background min-w-0 overflow-hidden md:h-[calc(100svh-1rem)] md:border md:shadow-none!">
        <Suspense fallback={<div className="h-topbar shrink-0 border-b" />}>
          <Topbar />
        </Suspense>
        <div className="@container/shell min-h-0 flex-1 overflow-y-auto bg-muted/40 p-4 dark:bg-transparent">{children}</div>
      </SidebarInset>
      {/* Also reads the URL, for the workspace; it renders nothing until opened, so no fallback. */}
      <Suspense fallback={null}>
        <SearchDialog />
      </Suspense>
    </SidebarProvider>
  );
}

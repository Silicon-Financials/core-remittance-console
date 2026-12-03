import { Suspense } from "react";

import { AppShell } from "@/components/app-shell/app-shell";
import { WorkspaceGate } from "@/components/app-shell/workspace-gate";
import { ConsoleLoading } from "@/components/app-shell/workspace-states";

export default function ConsoleLayout({ children }: LayoutProps<"/">) {
  return (
    // The gate reads the URL, so on a dynamic route it renders at request time.
    <Suspense fallback={<ConsoleLoading />}>
      <WorkspaceGate>
        <AppShell>{children}</AppShell>
      </WorkspaceGate>
    </Suspense>
  );
}

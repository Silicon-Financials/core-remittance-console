"use client";

import { Fragment, type ReactNode } from "react";

import { useConsoleWorkspace } from "@/features/workspace/workspace.hooks";

// Remounts the page when the active bureau changes, so no page number, filter or open dialog
// from one bureau is carried into another.
export function BureauScope({ children }: { children: ReactNode }) {
  const { bureau } = useConsoleWorkspace();

  return <Fragment key={bureau?.tenantId ?? "platform"}>{children}</Fragment>;
}

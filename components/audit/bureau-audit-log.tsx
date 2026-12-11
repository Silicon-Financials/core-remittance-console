"use client";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { AuditView } from "./audit-view";

/** The bureau's own log; the API returns only this bureau's events to its Admin and Compliance staff. */
export function BureauAuditLog() {
  const { tenantId } = useBureau();
  return (
    <AuditView
      description="Every change made in this bureau: who made it, when, and why. Nothing here can be edited or deleted."
      path={`/ops/tenants/${tenantId}/audit`}
    />
  );
}

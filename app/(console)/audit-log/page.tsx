import { AuditView } from "@/components/audit/audit-view";
import { SAMPLE_AUDIT_EVENTS } from "@/features/audit/audit.sample";

export default function AuditLogPage() {
  return (
    <AuditView
      description="Every change made in this bureau: who made it, when, and why. Nothing here can be edited or deleted."
      events={SAMPLE_AUDIT_EVENTS}
    />
  );
}

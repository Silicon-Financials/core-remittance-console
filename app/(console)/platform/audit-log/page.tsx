import { AuditView } from "@/components/audit/audit-view";
import { SAMPLE_PLATFORM_AUDIT_EVENTS } from "@/features/audit/audit.sample";

export default function PlatformAuditLogPage() {
  return (
    <AuditView
      description="What Gomindz did on any bureau, and changes to the platform itself. A bureau’s own staff work stays in its own log."
      events={SAMPLE_PLATFORM_AUDIT_EVENTS}
      showBureau
    />
  );
}

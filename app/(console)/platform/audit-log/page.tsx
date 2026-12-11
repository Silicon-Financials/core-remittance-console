import { AuditView } from "@/components/audit/audit-view";

export default function PlatformAuditLogPage() {
  return (
    <AuditView
      description="What Gomindz did on any bureau, and changes to the platform itself. A bureau’s own staff work stays in its own log."
      path="/platform/audit"
      isPlatform
    />
  );
}

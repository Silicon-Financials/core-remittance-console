import { FieldRow } from "@/components/field-row";
import { SettingsSection } from "@/components/settings-section";
import { Button } from "@/components/ui/button";
import { canGoLive } from "@/features/bureau/bureau.rules";
import type { Bureau, BureauAction } from "@/features/bureau/bureau.types";
import { KYB_STATUS } from "@/features/kyb/kyb.labels";

const READ_ONLY = "flex h-8 items-center gap-2 truncate rounded-lg border border-border/60 bg-muted/40 px-2.5 text-xs text-foreground/80";

interface BureauStandingSectionProps {
  bureau: Bureau;
  onAction: (action: BureauAction) => void;
}

/** Whether the bureau can be used at all, and whether it can take real money. */
export function BureauStandingSection({ bureau, onAction }: BureauStandingSectionProps) {
  const isSuspended = bureau.status === "SUSPENDED";
  let liveHint = "It can take real transfers.";
  if (!bureau.liveEnabled && bureau.kybStatus !== "APPROVED") liveHint = "Verification must be approved before it can go live.";
  if (!bureau.liveEnabled && bureau.kybStatus === "APPROVED") liveHint = "Verified and ready whenever you switch it on.";

  const footer = (
    <>
      {isSuspended && <Button size="sm" variant="outline" onClick={() => onAction("REACTIVATE")}>Reactivate</Button>}
      {!isSuspended && <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onAction("SUSPEND")}>Suspend bureau</Button>}
      {bureau.liveEnabled && <Button size="sm" variant="outline" onClick={() => onAction("STOP_LIVE")}>Stop live transfers</Button>}
      {!bureau.liveEnabled && <Button size="sm" disabled={!canGoLive(bureau)} onClick={() => onAction("GO_LIVE")}>Go live</Button>}
    </>
  );

  return (
    <SettingsSection title="Standing" description="Suspending locks everyone out. Going live lets it move real money; both are recorded in the audit log with your reason." footer={footer}>
      <div className="grid gap-4 @xl/main:grid-cols-3">
        <FieldRow label="Access" hint={isSuspended ? "Staff and customers can’t sign in." : "Staff and customers can sign in."}>
          <span className={READ_ONLY}>
            <span className={`size-1.5 rounded-full ${isSuspended ? "bg-red-500" : "bg-emerald-500"}`} />{isSuspended ? "Suspended" : "Active"}
          </span>
        </FieldRow>
        <FieldRow label="Live transfers" hint={liveHint}>
          <span className={READ_ONLY}>
            <span className={`size-1.5 rounded-full ${bureau.liveEnabled ? "bg-emerald-500" : "bg-muted-foreground/50"}`} />{bureau.liveEnabled ? "On" : "Off"}
          </span>
        </FieldRow>
        <FieldRow label="Verification" hint="Reviewed in KYB Review.">
          <span className={READ_ONLY}>{KYB_STATUS[bureau.kybStatus].label}</span>
        </FieldRow>
      </div>
    </SettingsSection>
  );
}

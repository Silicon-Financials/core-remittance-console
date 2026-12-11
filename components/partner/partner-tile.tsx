import { CircleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NEXT_ACTION, NOT_IN_USE, PARTNER_STATE, PAYOUT_FUNDING, settlementSentence, usageLabels } from "@/features/partner/partner.labels";
import { nextAction, partnerState } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerRow } from "@/features/partner/partner.types";
import { PartnerMark } from "./partner-mark";

interface PartnerTileProps {
  partner: PartnerRow;
  /** True while a status change is being saved, so Turn on can't be pressed twice. */
  isBusy: boolean;
  onOpen: (partner: PartnerRow) => void;
  onAction: (partner: PartnerRow, kind: NextActionKind) => void;
}

/** One directory entry: who, what it is set up for, whether it works, and what to do if it doesn't. */
export function PartnerTile({ partner, isBusy, onOpen, onAction }: PartnerTileProps) {
  const state = PARTNER_STATE[partnerState(partner)];
  const action = nextAction(partner);
  const actionKind = action ? action.kind : null;
  // Terms cover collections and settle-later payouts; the funding mode only matters once it pays out.
  const lines = [settlementSentence(partner.settlementCycleDays)];
  if (partner.configuredUsage.paysOutBy.length > 0) lines.push(PAYOUT_FUNDING[partner.payoutPrefunded ? "ADVANCE" : "LATER"].short);
  const termsLine = lines.join(" · ");

  return (
    <article className="relative flex flex-col rounded-2xl border bg-card transition-colors hover:border-foreground/20">
      <div className="flex items-start gap-3 p-4">
        <PartnerMark partner={partner} />
        <div className="min-w-0 flex-1 leading-tight">
          {/* The name stretches over the tile, so the whole card opens the partner. */}
          <button type="button" onClick={() => onOpen(partner)} className="block max-w-full truncate text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring/50">
            {partner.label}
          </button>
          <ul aria-label="Configured usage" className="mt-2 flex flex-wrap gap-1.5">
            {usageLabels(partner.configuredUsage).map((label) => (
              <li key={label} className={`rounded-full border px-2 py-0.5 text-[11px] ${label === NOT_IN_USE ? "border-dashed text-muted-foreground" : ""}`}>{label}</li>
            ))}
          </ul>
        </div>
        <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${state.tone}`}>
          <span className={`size-1.5 rounded-full ${state.dot}`} />{state.label}
        </span>
      </div>
      <div className="mt-auto flex min-h-12 items-center gap-3 border-t px-4 py-2.5">
        {action && (
          <>
            <CircleAlertIcon className="size-4 shrink-0 text-warning-foreground" />
            <span className="min-w-0 flex-1 text-[13px]">{action.reason}</span>
          </>
        )}
        {actionKind && (
          <Button variant="outline" size="sm" className="relative z-10" disabled={isBusy} onClick={() => onAction(partner, actionKind)}>
            {NEXT_ACTION[actionKind]}
          </Button>
        )}
        {!action && <span className="text-[13px] text-muted-foreground">{termsLine}</span>}
      </div>
    </article>
  );
}

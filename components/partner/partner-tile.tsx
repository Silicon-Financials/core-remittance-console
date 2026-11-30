import { CircleAlertIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PARTNER_STATE, purposeLine, settlementSentence } from "@/features/partner/partner.labels";
import { nextAction, partnerState, type PartnerUsage } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerConnection, PartnerRole } from "@/features/partner/partner.types";
import { PartnerMark } from "./partner-mark";

interface PartnerTileProps {
  partner: PartnerConnection;
  role: PartnerRole;
  usage: PartnerUsage;
  onOpen: (partner: PartnerConnection) => void;
  onAction: (partner: PartnerConnection, kind: NextActionKind) => void;
}

/** One directory entry: who, what for, whether it works, and what to do if it doesn't. */
export function PartnerTile({ partner, role, usage, onOpen, onAction }: PartnerTileProps) {
  const state = PARTNER_STATE[partnerState(partner)];
  const action = nextAction(partner);

  return (
    <article className="relative flex flex-col rounded-2xl border bg-card transition-colors hover:border-foreground/20">
      <div className="flex items-start gap-3 p-4">
        <PartnerMark partner={partner} />
        <div className="min-w-0 flex-1 leading-tight">
          {/* The name stretches over the tile, so the whole card opens the partner. */}
          <button type="button" onClick={() => onOpen(partner)} className="block truncate text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring/50">
            {partner.label}
          </button>
          <p className="mt-1 text-[13px] text-muted-foreground">{purposeLine(role, usage)}</p>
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
            <Button variant="outline" size="sm" className="relative z-10" onClick={() => onAction(partner, action.kind)}>{action.label}</Button>
          </>
        )}
        {!action && <span className="text-[13px] text-muted-foreground">{settlementSentence(partner.payoutPrefunded, partner.settlementCycleDays)}</span>}
      </div>
    </article>
  );
}

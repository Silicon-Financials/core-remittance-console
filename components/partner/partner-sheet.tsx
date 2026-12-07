"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNER_STATE, usageLabels } from "@/features/partner/partner.labels";
import { partnerState } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerRow } from "@/features/partner/partner.types";
import { PartnerMark } from "./partner-mark";
import { PartnerOverview } from "./partner-overview";
import { PartnerSetup } from "./partner-setup";

export type PartnerTab = "overview" | "setup";

interface PartnerSheetProps {
  partner: PartnerRow;
  tab: PartnerTab;
  isOpen: boolean;
  /** True while a status or settlement change is being saved. */
  isSaving: boolean;
  onTabChange: (tab: PartnerTab) => void;
  onOpenChange: (isOpen: boolean) => void;
  onAction: (partner: PartnerRow, kind: NextActionKind) => void;
  onSaveTerms: (partner: PartnerRow, settlementCycleDays: number) => void;
  onPause: (partner: PartnerRow) => void;
  onEditKeys: (partner: PartnerRow) => void;
}

export function PartnerSheet({ partner, tab, isOpen, isSaving, onTabChange, onOpenChange, onAction, onSaveTerms, onPause, onEditKeys }: PartnerSheetProps) {
  const stateKey = partnerState(partner);
  const state = PARTNER_STATE[stateKey];
  const isOurs = partner.managedBy === "TENANT";
  // Pausing goes by the stored status: an active partner still waiting on its setup can be paused too.
  const canPause = isOurs && partner.status === "ACTIVE";
  const canTurnOn = isOurs && stateKey === "PAUSED";

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        <div className="flex items-center gap-3 border-b px-5 pt-5 pb-4 pe-12">
          <PartnerMark partner={partner} className="size-11" />
          <div className="min-w-0 leading-tight">
            <SheetTitle className="truncate text-lg font-medium">{partner.label}</SheetTitle>
            <SheetDescription className="mt-1 flex items-center gap-1.5 text-xs">
              <span className={`size-1.5 rounded-full ${state.dot}`} />{state.label} · {usageLabels(partner.configuredUsage).join(" · ")}
            </SheetDescription>
          </div>
        </div>
        <Tabs value={tab} onValueChange={(next) => onTabChange(next as PartnerTab)} className="min-h-0 flex-1 gap-0">
          <TabsList variant="line" className="w-full justify-start gap-4 border-b px-5">
            <TabsTrigger value="overview" className="flex-none px-0">Overview</TabsTrigger>
            <TabsTrigger value="setup" className="flex-none px-0">Setup</TabsTrigger>
          </TabsList>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <TabsContent value="overview">
              <PartnerOverview key={partner.id} partner={partner} isSaving={isSaving} onAction={onAction} onSaveTerms={onSaveTerms} />
            </TabsContent>
            <TabsContent value="setup"><PartnerSetup partner={partner} onEditKeys={onEditKeys} /></TabsContent>
          </div>
        </Tabs>
        {(canPause || canTurnOn) && (
          <div className="flex justify-end border-t px-5 py-3.5">
            {canPause && <Button variant="outline" disabled={isSaving} onClick={() => onPause(partner)}>Pause partner</Button>}
            {canTurnOn && <Button disabled={isSaving} onClick={() => onAction(partner, "TURN_ON")}>Turn on</Button>}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

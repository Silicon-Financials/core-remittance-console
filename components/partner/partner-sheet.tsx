"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PARTNER_ROLE, PARTNER_STATE } from "@/features/partner/partner.labels";
import { partnerState, type PartnerUsage } from "@/features/partner/partner.rules";
import type { NextActionKind, PartnerConnection } from "@/features/partner/partner.types";
import { PartnerMark } from "./partner-mark";
import { PartnerOverview } from "./partner-overview";
import { PartnerSetup } from "./partner-setup";

export type PartnerTab = "overview" | "setup";

interface PartnerSheetProps {
  partner: PartnerConnection;
  usage: PartnerUsage;
  tab: PartnerTab;
  isOpen: boolean;
  onTabChange: (tab: PartnerTab) => void;
  onOpenChange: (isOpen: boolean) => void;
  onAction: (partner: PartnerConnection, kind: NextActionKind) => void;
  onPause: (partner: PartnerConnection) => void;
  onEditKeys: (partner: PartnerConnection) => void;
}

export function PartnerSheet({ partner, usage, tab, isOpen, onTabChange, onOpenChange, onAction, onPause, onEditKeys }: PartnerSheetProps) {
  const stateKey = partnerState(partner);
  const state = PARTNER_STATE[stateKey];
  const isOurs = partner.managedBy === "TENANT";

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 p-0 sm:max-w-md">
        <div className="flex items-center gap-3 border-b px-5 pt-5 pb-4 pe-12">
          <PartnerMark partner={partner} className="size-11" />
          <div className="min-w-0 leading-tight">
            <SheetTitle className="truncate text-lg font-medium">{partner.label}</SheetTitle>
            <SheetDescription className="mt-1 flex items-center gap-1.5 text-xs">
              <span className={`size-1.5 rounded-full ${state.dot}`} />{state.label} · {PARTNER_ROLE[partner.roles[0]].verb.toLowerCase()} money
            </SheetDescription>
          </div>
        </div>
        <Tabs value={tab} onValueChange={(next) => onTabChange(next as PartnerTab)} className="min-h-0 flex-1 gap-0">
          <TabsList variant="line" className="w-full justify-start gap-4 border-b px-5">
            <TabsTrigger value="overview" className="flex-none px-0">Overview</TabsTrigger>
            <TabsTrigger value="setup" className="flex-none px-0">Setup</TabsTrigger>
          </TabsList>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <TabsContent value="overview"><PartnerOverview key={partner.id} partner={partner} usage={usage} onAction={onAction} /></TabsContent>
            <TabsContent value="setup"><PartnerSetup partner={partner} onEditKeys={onEditKeys} /></TabsContent>
          </div>
        </Tabs>
        {isOurs && stateKey !== "SETUP_NEEDED" && (
          <div className="flex justify-end border-t px-5 py-3.5">
            {stateKey === "ACTIVE" && <Button variant="outline" onClick={() => onPause(partner)}>Pause partner</Button>}
            {stateKey === "PAUSED" && <Button onClick={() => onAction(partner, "TURN_ON")}>Turn on</Button>}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

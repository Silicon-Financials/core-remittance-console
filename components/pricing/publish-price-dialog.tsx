"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import type { NewPriceInput, PriceBoardRow } from "@/features/pricing/pricing.types";
import { PriceFields } from "./price-fields";
import { PublishPreview } from "./publish-preview";
import { usePriceForm } from "./use-price-form";

interface PublishPriceDialogProps {
  route: PriceBoardRow;
  isSaving: boolean;
  onSave: (input: NewPriceInput) => void;
  onClose: () => void;
}

export function PublishPriceDialog({ route, isSaving, onSave, onClose }: PublishPriceDialogProps) {
  const form = usePriceForm(route);
  const { input } = form;
  const { originCountry, destinationCountry } = route.corridor;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_1fr_auto] gap-0 p-0 sm:max-w-lg md:max-w-4xl">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Publish a price</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            {FUNDING_METHOD[route.fundingMethod]} to {PAYOUT_METHOD[route.payoutMethod].toLowerCase()}, {COUNTRY_NAME[originCountry] ?? originCountry} to {COUNTRY_NAME[destinationCountry] ?? destinationCountry}. It takes effect without a second approval.
          </DialogDescription>
        </div>
        <div className="no-scrollbar grid min-h-0 content-start gap-6 overflow-y-auto px-5 py-5 md:grid-cols-2 md:gap-8">
          <PriceFields form={form} />
          <PublishPreview form={form} />
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={input === null || isSaving} onClick={() => input && onSave(input)}>
            {isSaving ? "Publishing…" : "Publish price"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

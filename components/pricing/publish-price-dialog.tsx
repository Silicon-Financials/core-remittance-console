"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { PricePair } from "@/features/pricing/pricing.types";
import { PriceFields } from "./price-fields";
import { PublishPreview } from "./publish-preview";
import { usePublishPrice } from "./use-publish-price";

interface PublishPriceDialogProps {
  pairs: PricePair[];
  initialKey: string;
  onSave: () => void;
  onClose: () => void;
}

export function PublishPriceDialog({ pairs, initialKey, onSave, onClose }: PublishPriceDialogProps) {
  const form = usePublishPrice(pairs, initialKey);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_1fr_auto] gap-0 p-0 sm:max-w-lg md:max-w-4xl">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Publish a price</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            The rate and fee customers are quoted on one route. It takes effect without a second approval.
          </DialogDescription>
        </div>
        <div className="no-scrollbar grid min-h-0 content-start gap-6 overflow-y-auto px-5 py-5 md:grid-cols-2 md:gap-8">
          <PriceFields form={form} pairs={pairs} />
          <PublishPreview form={form} />
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={!form.isReady} onClick={onSave}>Publish price</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

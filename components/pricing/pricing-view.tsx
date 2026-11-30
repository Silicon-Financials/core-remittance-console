"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PricingIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { WITHDRAW_PRICE, WITHDRAW_SCHEDULED_PRICE } from "@/features/pricing/pricing.actions";
import { formatRate } from "@/features/pricing/pricing.labels";
import { SAMPLE_PRICE_PAIRS, SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PricePair, PriceVersion } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { toast } from "@/lib/toast";
import { PriceBoard } from "./price-board";
import { PriceDialog } from "./price-dialog";
import { PublishPriceDialog } from "./publish-price-dialog";

export function PricingView() {
  const [opened, setOpened] = useState<PricePair | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [publishKey, setPublishKey] = useState<string | null>(null);
  const [toWithdraw, setToWithdraw] = useState<PriceVersion | null>(null);

  const open = (pair: PricePair) => {
    setOpened(pair);
    setDialogOpen(true);
  };

  // The price dialog closes first, so the next dialog never sits on top of it.
  const publishFor = (pair: PricePair) => {
    setDialogOpen(false);
    setPublishKey(pair.key);
  };
  const askToWithdraw = (version: PriceVersion) => {
    setDialogOpen(false);
    setToWithdraw(version);
  };

  const finish = () => {
    toast("Sample data: nothing was sent");
    setToWithdraw(null);
    setPublishKey(null);
  };

  const isScheduled = toWithdraw !== null && Date.parse(toWithdraw.validFrom) > SAMPLE_PRICING_NOW;
  const withdrawCurrency = SAMPLE_PRICE_PAIRS.find((pair) => pair.corridor.id === toWithdraw?.corridorId)?.corridor.receiveCurrency;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Pricing" description="The rate and fee each route is quoted at. Every change is a new version; old ones stay on record." />
        {SAMPLE_PRICE_PAIRS.length > 0 && <Button onClick={() => setPublishKey(SAMPLE_PRICE_PAIRS[0].key)}><PlusIcon />Publish price</Button>}
      </div>
      <PriceBoard pairs={SAMPLE_PRICE_PAIRS} onOpen={open} />
      {opened && (
        <PriceDialog key={opened.key} pair={opened} isOpen={isDialogOpen} onOpenChange={setDialogOpen} onPublish={publishFor} onWithdraw={askToWithdraw} />
      )}
      {publishKey && <PublishPriceDialog pairs={SAMPLE_PRICE_PAIRS} initialKey={publishKey} onSave={finish} onClose={() => setPublishKey(null)} />}
      {toWithdraw && (
        <ConfirmDialog
          {...(isScheduled ? WITHDRAW_SCHEDULED_PRICE : WITHDRAW_PRICE)}
          icon={PricingIcon}
          summary={
            <>
              {FUNDING_METHOD[toWithdraw.fundingMethod]} to {PAYOUT_METHOD[toWithdraw.payoutMethod].toLowerCase()} · {formatRate(toWithdraw.customerRate)} {withdrawCurrency} from {formatDay(toWithdraw.validFrom)}
            </>
          }
          onConfirm={finish}
          onClose={() => setToWithdraw(null)}
        />
      )}
    </div>
  );
}

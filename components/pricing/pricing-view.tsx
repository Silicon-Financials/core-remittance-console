"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PricingIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { Card } from "@/components/ui/card";
import { FUNDING_METHOD, PAYOUT_METHOD } from "@/features/corridor/corridor.labels";
import { WITHDRAW_PRICE, WITHDRAW_SCHEDULED_PRICE } from "@/features/pricing/pricing.actions";
import { usePriceBoard, usePublishPrice, useWithdrawPrice } from "@/features/pricing/pricing.hooks";
import { formatRate } from "@/features/pricing/pricing.labels";
import type { NewPriceInput, PriceBoardRow, PriceHistoryRow } from "@/features/pricing/pricing.types";
import { formatDay } from "@/lib/date";
import { PriceBoard } from "./price-board";
import { PriceDialog } from "./price-dialog";
import { PublishPriceDialog } from "./publish-price-dialog";

export function PricingView() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [publishFor, setPublishFor] = useState<PriceBoardRow | null>(null);
  const [toWithdraw, setToWithdraw] = useState<{ version: PriceHistoryRow; receiveCurrency: string } | null>(null);
  const board = usePriceBoard({ page, limit });
  const publishPrice = usePublishPrice();
  const withdrawPrice = useWithdrawPrice();

  // Read from the board, so the open dialog shows the route's price as last saved.
  const opened = board.data?.data.find((route) => route.routeId === openedId);

  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const open = (route: PriceBoardRow) => {
    setOpenedId(route.routeId);
    setDialogOpen(true);
  };

  // The price dialog closes first, so the next dialog never sits on top of it.
  const startPublishing = (route: PriceBoardRow) => {
    setDialogOpen(false);
    setPublishFor(route);
  };
  const askToWithdraw = (version: PriceHistoryRow, receiveCurrency: string) => {
    setDialogOpen(false);
    setToWithdraw({ version, receiveCurrency });
  };

  // The form stays open on a failure, such as a start the server's clock says is already past.
  const publish = (route: PriceBoardRow, input: NewPriceInput) =>
    publishPrice.mutate({ corridorId: route.corridor.id, input }, { onSuccess: () => setPublishFor(null) });

  const withdraw = (reason: string | null) => {
    if (toWithdraw && reason !== null) withdrawPrice.mutate({ priceId: toWithdraw.version.id, reason });
    setToWithdraw(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Pricing" description="The rate and fee each route is quoted at. Every change is a new version; old ones stay on record." />
      {!board.data && (
        <Card className="gap-0 py-0">
          <ListStatus isPending={board.isPending} isError={board.isError} what="your prices" onRetry={() => board.refetch()} />
        </Card>
      )}
      {board.data && (
        // Dimmed while the next page replaces the one still showing.
        <div className={board.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <PriceBoard
            routes={board.data.data}
            onOpen={open}
            onPublish={startPublishing}
            footer={<Pager page={page} limit={limit} total={board.data.pagination.total} onPageChange={setPage} onLimitChange={changeLimit} />}
          />
        </div>
      )}
      {opened && (
        <PriceDialog
          key={opened.routeId}
          route={opened}
          isOpen={isDialogOpen}
          onOpenChange={setDialogOpen}
          onPublish={startPublishing}
          onWithdraw={(version) => askToWithdraw(version, opened.corridor.receiveCurrency)}
        />
      )}
      {publishFor && (
        <PublishPriceDialog route={publishFor} isSaving={publishPrice.isPending} onSave={(input) => publish(publishFor, input)} onClose={() => setPublishFor(null)} />
      )}
      {toWithdraw && (
        <ConfirmDialog
          {...(toWithdraw.version.state === "SCHEDULED" ? WITHDRAW_SCHEDULED_PRICE : WITHDRAW_PRICE)}
          icon={PricingIcon}
          summary={
            <>
              {FUNDING_METHOD[toWithdraw.version.fundingMethod]} to {PAYOUT_METHOD[toWithdraw.version.payoutMethod].toLowerCase()} · {formatRate(toWithdraw.version.customerRate)} {toWithdraw.receiveCurrency} from {formatDay(toWithdraw.version.validFrom)}
            </>
          }
          onConfirm={withdraw}
          onClose={() => setToWithdraw(null)}
        />
      )}
    </div>
  );
}

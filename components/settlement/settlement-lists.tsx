"use client";

import { useState } from "react";

import { FilterChips } from "@/components/filter-chips";
import { ListStatus } from "@/components/list-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useObligations, usePayments, useSkippedObligations } from "@/features/settlement/settlement.hooks";
import type { ObligationStatus, SettlementScope } from "@/features/settlement/settlement.types";
import { ObligationTable } from "./obligation-table";
import { PaymentTable } from "./payment-table";
import { SkippedList } from "./skipped-list";

const STATUS_FILTERS: Record<ObligationStatus, { label: string; dot: string }> = {
  OUTSTANDING: { label: "Outstanding", dot: "bg-amber-500" },
  SETTLED: { label: "Settled", dot: "bg-emerald-600" },
};

interface LoadMoreProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

function LoadMore({ hasNextPage, isFetchingNextPage, onLoadMore }: LoadMoreProps) {
  if (!hasNextPage) return null;
  return (
    <div className="flex justify-center border-t py-3">
      <Button variant="ghost" size="sm" disabled={isFetchingNextPage} onClick={onLoadMore}>{isFetchingNextPage ? "Loading…" : "Load more"}</Button>
    </div>
  );
}

/** Items, payments and untracked transfers, filtered on the server to the selected position. */
export function SettlementLists({ scope }: { scope: SettlementScope }) {
  const [status, setStatus] = useState<ObligationStatus | null>("OUTSTANDING");
  const obligations = useObligations(scope, status);
  const payments = usePayments(scope);
  const skipped = useSkippedObligations();
  const skippedItems = skipped.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Card className="gap-0 py-0">
      <Tabs defaultValue="obligations" className="gap-0">
        <TabsList variant="line" className="h-12! w-full justify-start border-b px-4">
          <TabsTrigger value="obligations" className="flex-none px-2">Items owed</TabsTrigger>
          <TabsTrigger value="payments" className="flex-none px-2">Payments</TabsTrigger>
          <TabsTrigger value="skipped" className="flex-none px-2">
            Not tracked {skippedItems.length > 0 && <span className="rounded-full bg-warning px-1.5 text-[11px] text-warning-foreground">{skippedItems.length}{skipped.hasNextPage && "+"}</span>}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="obligations">
          <div className="no-scrollbar overflow-x-auto border-b px-4 py-2.5">
            <FilterChips label="Filter by settlement" value={status} options={STATUS_FILTERS} onChange={setStatus} />
          </div>
          <ListStatus isPending={obligations.isPending} isError={obligations.isError} what="settlement items" onRetry={() => obligations.refetch()} />
          {obligations.data && <ObligationTable obligations={obligations.data.pages.flatMap((page) => page.data)} />}
          <LoadMore hasNextPage={obligations.hasNextPage} isFetchingNextPage={obligations.isFetchingNextPage} onLoadMore={() => obligations.fetchNextPage()} />
        </TabsContent>
        <TabsContent value="payments">
          <ListStatus isPending={payments.isPending} isError={payments.isError} what="settlement payments" onRetry={() => payments.refetch()} />
          {payments.data && <PaymentTable payments={payments.data.pages.flatMap((page) => page.data)} />}
          <LoadMore hasNextPage={payments.hasNextPage} isFetchingNextPage={payments.isFetchingNextPage} onLoadMore={() => payments.fetchNextPage()} />
        </TabsContent>
        <TabsContent value="skipped">
          <ListStatus isPending={skipped.isPending} isError={skipped.isError} what="untracked transfers" onRetry={() => skipped.refetch()} />
          {skipped.data && <SkippedList items={skippedItems} />}
          <LoadMore hasNextPage={skipped.hasNextPage} isFetchingNextPage={skipped.isFetchingNextPage} onLoadMore={() => skipped.fetchNextPage()} />
        </TabsContent>
      </Tabs>
    </Card>
  );
}

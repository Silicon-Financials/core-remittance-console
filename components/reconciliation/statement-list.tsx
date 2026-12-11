"use client";

import { useState } from "react";

import { ListStatus } from "@/components/list-status";
import { LoadMore } from "@/components/load-more";
import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { useStatements } from "@/features/reconciliation/reconciliation.hooks";
import type { PartnerStatement } from "@/features/reconciliation/reconciliation.types";
import { StatementDialog } from "./statement-dialog";
import { StatementTable } from "./statement-table";

export function StatementList() {
  const statements = useStatements();
  const [opened, setOpened] = useState<PartnerStatement | null>(null);
  const rows = statements.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b px-5 py-4">
        <h2 className="text-base font-medium">Statements</h2>
        <p className="text-xs text-muted-foreground">Partner statements and their reconciliation results.</p>
      </div>
      {!statements.data && <ListStatus isPending={statements.isPending} isError={statements.isError} what="statements" onRetry={() => statements.refetch()} />}
      {statements.data && rows.length === 0 && <PanelEmpty title="No statements yet" detail="Checked partner statements are listed here." />}
      {rows.length > 0 && <StatementTable statements={rows} onOpen={setOpened} />}
      <LoadMore hasNextPage={statements.hasNextPage} isFetchingNextPage={statements.isFetchingNextPage} onLoadMore={() => statements.fetchNextPage()} />
      {opened && <StatementDialog key={opened.id} statement={opened} isOpen onOpenChange={(isOpen) => !isOpen && setOpened(null)} />}
    </Card>
  );
}

"use client";

import { ShieldAlertIcon } from "lucide-react";
import { useState } from "react";

import { FilterChips } from "@/components/filter-chips";
import { ListStatus } from "@/components/list-status";
import { LoadMore } from "@/components/load-more";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuditEvents } from "@/features/audit/audit.hooks";
import { AUDIT_AREA } from "@/features/audit/audit.labels";
import { actionsMatching } from "@/features/audit/audit.rules";
import type { AuditArea, AuditEvent } from "@/features/audit/audit.types";
import { AuditDialog } from "./audit-dialog";
import { AuditTable } from "./audit-table";

const SEARCH_DELAY_MS = 300;

interface AuditViewProps {
  description: string;
  /** The feed's API path: the bureau's own log, or the platform feed. */
  path: string;
  /** The platform feed spans every bureau: it names the bureau on each row, searches by it, and keeps diagnostic detail. */
  isPlatform?: boolean;
}

export function AuditView({ description, path, isPlatform = false }: AuditViewProps) {
  const [person, setPerson] = useState("");
  const [bureau, setBureau] = useState("");
  const [area, setArea] = useState<AuditArea | null>(null);
  const [isSensitiveOnly, setSensitiveOnly] = useState(false);
  const [opened, setOpened] = useState<AuditEvent | null>(null);
  const [isOpen, setOpen] = useState(false);
  const settledPerson = useDebounce(person.trim(), SEARCH_DELAY_MS);
  const settledBureau = useDebounce(bureau.trim(), SEARCH_DELAY_MS);
  // Area and Sensitive only together mean the actions both allow; none in common returns nothing.
  const actions = actionsMatching(area, isSensitiveOnly);
  const events = useAuditEvents(path, { actor: settledPerson, bureau: isPlatform ? settledBureau : "", actions });
  const rows = events.data?.pages.flatMap((page) => page.data) ?? [];

  const open = (event: AuditEvent) => {
    setOpened(event);
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Audit Log" description={description} />
      <div className="flex flex-col gap-2">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
          <SearchInput label="Person" value={person} onChange={setPerson} />
          {isPlatform && <SearchInput label="Bureau" value={bureau} onChange={setBureau} />}
          <Button
            variant={isSensitiveOnly ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={isSensitiveOnly}
            className={isSensitiveOnly ? "shrink-0 ring-2 ring-warning-foreground/30" : "shrink-0 text-muted-foreground"}
            onClick={() => setSensitiveOnly(!isSensitiveOnly)}
          >
            <ShieldAlertIcon className="text-warning-foreground" />Sensitive only
          </Button>
          <Separator orientation="vertical" className="h-5 self-center!" />
          <FilterChips label="Filter by area" value={area} options={AUDIT_AREA} onChange={setArea} />
        </div>
        <Card className="gap-0 py-0">
          {!events.data && <ListStatus isPending={events.isPending} isError={events.isError} what="the audit log" onRetry={() => events.refetch()} />}
          {events.data && (
            <div className={`transition-opacity ${events.isPlaceholderData ? "opacity-60" : ""}`}>
              <AuditTable rows={rows} showBureau={isPlatform} onOpen={open} />
            </div>
          )}
          <LoadMore hasNextPage={events.hasNextPage} isFetchingNextPage={events.isFetchingNextPage} onLoadMore={() => events.fetchNextPage()} />
        </Card>
      </div>
      {opened && <AuditDialog key={opened.id} event={opened} showDiagnostics={isPlatform} isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

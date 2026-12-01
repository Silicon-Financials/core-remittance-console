"use client";

import { useState } from "react";
import { ShieldAlertIcon } from "lucide-react";

import { FilterChips } from "@/components/filter-chips";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AUDIT_AREA } from "@/features/audit/audit.labels";
import { actorLabel, describeEvent } from "@/features/audit/audit.rules";
import type { AuditArea, AuditEvent } from "@/features/audit/audit.types";
import { AuditDialog } from "./audit-dialog";
import { AuditTable } from "./audit-table";

// The API pages by cursor, newest first, so the log grows with "Show older" rather than numbered pages.
const PAGE_SIZE = 15;
const AREA_KEYS = Object.keys(AUDIT_AREA) as AuditArea[];

interface AuditViewProps {
  description: string;
  events: AuditEvent[];
  /** The platform feed spans every bureau, so it names the bureau on each row. */
  showBureau?: boolean;
}

export function AuditView({ description, events, showBureau = false }: AuditViewProps) {
  const [search, setSearch] = useState("");
  const [area, setArea] = useState<AuditArea | null>(null);
  const [isSensitiveOnly, setSensitiveOnly] = useState(false);
  const [shownCount, setShownCount] = useState(PAGE_SIZE);
  const [opened, setOpened] = useState<AuditEvent | null>(null);
  const [isOpen, setOpen] = useState(false);

  const query = search.trim().toLowerCase();
  const loaded = events.slice(0, shownCount);
  // Only the areas this feed actually has, so a chip never filters to nothing.
  const presentAreas = new Set(events.map((event) => describeEvent(event).area));
  const areaOptions: Partial<typeof AUDIT_AREA> = {};
  for (const key of AREA_KEYS) {
    if (presentAreas.has(key)) areaOptions[key] = AUDIT_AREA[key];
  }
  const rows = loaded.filter((event) => {
    const action = describeEvent(event);
    if (area !== null && action.area !== area) return false;
    if (isSensitiveOnly && !action.isSensitive) return false;
    if (!query) return true;
    const bureau = event.tenantName?.toLowerCase() ?? "";
    return action.label.toLowerCase().includes(query) || actorLabel(event).toLowerCase().includes(query) || bureau.includes(query);
  });
  const hasOlder = shownCount < events.length;

  const open = (event: AuditEvent) => {
    setOpened(event);
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Audit Log" description={description} />
      <div className="flex flex-col gap-2">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
          <SearchInput label={showBureau ? "Person, bureau or action" : "Person or action"} value={search} onChange={setSearch} />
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
          <FilterChips label="Filter by area" value={area} options={areaOptions} onChange={setArea} />
        </div>
        <Card className="gap-0 py-0">
          <AuditTable rows={rows} showBureau={showBureau} onOpen={open} />
          <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground">
            <span className="tabular-nums">Showing the latest {loaded.length} events</span>
            {hasOlder && <Button variant="outline" size="sm" onClick={() => setShownCount(shownCount + PAGE_SIZE)}>Show older</Button>}
            {!hasOlder && <span>That’s everything</span>}
          </div>
        </Card>
      </div>
      {opened && <AuditDialog key={opened.id} event={opened} isOpen={isOpen} onOpenChange={setOpen} />}
    </div>
  );
}

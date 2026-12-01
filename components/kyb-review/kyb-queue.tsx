"use client";

import { PanelEmpty } from "@/components/panel-empty";
import { SearchInput } from "@/components/search-input";
import { SAMPLE_KYB_REVIEW_NOW } from "@/features/kyb/kyb.review.sample";
import type { KybQueueItem } from "@/features/kyb/kyb.types";
import { formatAge } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

// A bureau waiting more than two days for a decision is flagged; that is the review target.
const LATE_AFTER_MS = 48 * 3_600_000;

interface KybQueueProps {
  items: KybQueueItem[];
  selectedId: string | null;
  search: string;
  onSearchChange: (search: string) => void;
  onSelect: (item: KybQueueItem) => void;
}

export function KybQueue({ items, selectedId, search, onSearchChange, onSelect }: KybQueueProps) {
  return (
    <div className="flex min-h-0 flex-col border-b @4xl/desk:border-e @4xl/desk:border-b-0">
      <div className="border-b px-3 py-2.5 [&_[data-slot=input-group]]:w-full">
        <SearchInput label="Search bureaus" value={search} onChange={onSearchChange} />
      </div>
      <ul aria-label="Bureaus, oldest first" className="no-scrollbar max-h-80 overflow-y-auto p-1.5 @4xl/desk:max-h-none @4xl/desk:flex-1">
        {items.length === 0 && <li><PanelEmpty title="Nothing here" detail="No bureaus match." /></li>}
        {items.map((item) => {
          const isSelected = item.tenantId === selectedId;
          const isLate = item.status === "PENDING_REVIEW" && SAMPLE_KYB_REVIEW_NOW - Date.parse(item.submittedAt) > LATE_AFTER_MS;
          return (
            <li key={item.tenantId}>
              <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(item)}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-current:bg-muted"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-[11px] font-semibold">{initialsOf(item.tenantName)}</span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-medium">{item.tenantName}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">Sent {formatAge(item.submittedAt, SAMPLE_KYB_REVIEW_NOW)} ago</span>
                </span>
                {isLate && <span className="rounded-md bg-critical px-1.5 text-[11px] leading-5 text-critical-foreground">Late</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

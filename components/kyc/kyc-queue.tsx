"use client";

import { SearchInput } from "@/components/search-input";
import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { isOverdue } from "@/features/kyc/kyc.rules";
import { SAMPLE_KYC_NOW } from "@/features/kyc/kyc.sample";
import type { KycQueueItem } from "@/features/kyc/kyc.types";
import { formatAge } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

interface KycQueueProps {
  items: KycQueueItem[];
  selectedId: string | null;
  search: string;
  onSearchChange: (search: string) => void;
  onSelect: (item: KycQueueItem) => void;
}

export function KycQueue({ items, selectedId, search, onSearchChange, onSelect }: KycQueueProps) {
  return (
    <div className="flex min-h-0 flex-col border-b @4xl/desk:border-e @4xl/desk:border-b-0">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5 [&_[data-slot=input-group]]:w-full">
        <SearchInput label="Search by name" value={search} onChange={onSearchChange} />
      </div>
      <ul aria-label="Submissions, oldest first" className="no-scrollbar max-h-80 overflow-y-auto p-1.5 @4xl/desk:max-h-none @4xl/desk:flex-1">
        {items.length === 0 && <li><PanelEmpty title="Nothing here" detail="No submissions match." /></li>}
        {items.map((item) => {
          const isSelected = item.customerId === selectedId;
          const isLate = item.status === "PENDING_REVIEW" && isOverdue(item.submittedAt, SAMPLE_KYC_NOW);
          return (
            <li key={item.customerId}>
              <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(item)}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-current:bg-muted"
              >
                <Avatar className="size-8"><AvatarFallback className="text-xs font-medium">{initialsOf(item.legalName)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-medium">{item.legalName}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">Submitted {formatAge(item.submittedAt, SAMPLE_KYC_NOW)} ago</span>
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

"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const LIMITS: Record<string, string> = { "20": "20 rows", "50": "50 rows", "100": "100 rows" };

interface CursorPagerProps {
  page: number;
  limit: number;
  count: number;
  hasNextPage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onLimitChange: (limit: number) => void;
}

/** Cursor endpoints return no total, so there is no page count to show. */
export function CursorPager({ page, limit, count, hasNextPage, onPrevious, onNext, onLimitChange }: CursorPagerProps) {
  return (
    <div className="flex items-center gap-2 border-t px-4 py-2.5 text-[13px]">
      <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page === 1} onClick={onPrevious}>
        <ChevronLeftIcon />
      </Button>
      <span className="px-1 tabular-nums">Page {page}</span>
      <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={!hasNextPage} onClick={onNext}>
        <ChevronRightIcon />
      </Button>
      <Select value={String(limit)} items={LIMITS} onValueChange={(next) => onLimitChange(Number(next))}>
        <SelectTrigger size="sm" aria-label="Rows per page" className="ms-1 text-[13px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          {Object.entries(LIMITS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      <span className="ms-1 text-muted-foreground tabular-nums max-sm:hidden">{count} on this page</span>
    </div>
  );
}

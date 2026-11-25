"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const LIMITS: Record<string, string> = { "20": "20 rows", "50": "50 rows", "100": "100 rows" };

interface PagerProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function Pager({ page, limit, total, onPageChange, onLimitChange }: PagerProps) {
  const pageCount = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="flex items-center gap-2 border-t px-4 py-2.5 text-[13px]">
      <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeftIcon />
      </Button>
      <span className="px-1 tabular-nums">
        Page {page} <span className="text-muted-foreground">of {pageCount}</span>
      </span>
      <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
        <ChevronRightIcon />
      </Button>
      <Select value={String(limit)} items={LIMITS} onValueChange={(next) => onLimitChange(Number(next))}>
        <SelectTrigger size="sm" aria-label="Rows per page" className="ms-1 text-[13px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          {Object.entries(LIMITS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      <span className="ms-1 text-muted-foreground tabular-nums">{total} {total === 1 ? "result" : "results"}</span>
    </div>
  );
}

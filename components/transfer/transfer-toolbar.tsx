"use client";

import { CalendarIcon } from "lucide-react";

import { FilterChips } from "@/components/filter-chips";
import { SearchInput } from "@/components/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { TRANSFER_STATUS } from "@/features/transfer/transfer.labels";
import type { TransferStatus } from "@/features/transfer/transfer.types";

export type TransferPeriod = "any" | "1" | "7" | "30";

const PERIODS: Record<TransferPeriod, string> = { any: "Any date", "1": "Last 24 hours", "7": "Last 7 days", "30": "Last 30 days" };

interface TransferToolbarProps {
  search: string;
  status: TransferStatus | null;
  period: TransferPeriod;
  onSearchChange: (search: string) => void;
  onStatusChange: (status: TransferStatus | null) => void;
  onPeriodChange: (period: TransferPeriod) => void;
}

export function TransferToolbar({ search, status, period, onSearchChange, onStatusChange, onPeriodChange }: TransferToolbarProps) {
  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
      <SearchInput label="Reference or name" value={search} onChange={onSearchChange} />
      <Select value={period} items={PERIODS} onValueChange={(next) => onPeriodChange(next ?? "any")}>
        <SelectTrigger size="sm" aria-label="Date range" className="shrink-0 text-[13px]">
          <CalendarIcon className="text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(PERIODS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
        </SelectContent>
      </Select>
      <Separator orientation="vertical" className="h-5 self-center!" />
      <FilterChips label="Filter by status" value={status} options={TRANSFER_STATUS} onChange={onStatusChange} />
    </div>
  );
}

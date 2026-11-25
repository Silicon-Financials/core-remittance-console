"use client";

import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { TRANSFER_STATUS } from "@/features/transfer/transfer.labels";
import type { TransferStatus } from "@/features/transfer/transfer.types";

export type TransferPeriod = "any" | "1" | "7" | "30";

const PERIODS: Record<TransferPeriod, string> = { any: "Any date", "1": "Last 24 hours", "7": "Last 7 days", "30": "Last 30 days" };
const STATUSES = Object.keys(TRANSFER_STATUS) as TransferStatus[];

interface TransferToolbarProps {
  status: TransferStatus | null;
  period: TransferPeriod;
  onStatusChange: (status: TransferStatus | null) => void;
  onPeriodChange: (period: TransferPeriod) => void;
}

export function TransferToolbar({ status, period, onStatusChange, onPeriodChange }: TransferToolbarProps) {
  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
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
      <div role="group" aria-label="Filter by status" className="flex gap-1.5">
        <Button variant={status === null ? "secondary" : "ghost"} size="sm" aria-pressed={status === null} onClick={() => onStatusChange(null)}>
          All
        </Button>
        {STATUSES.map((option) => (
          <Button
            key={option}
            variant={status === option ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={status === option}
            className={status === option ? "" : "text-muted-foreground"}
            onClick={() => onStatusChange(status === option ? null : option)}
          >
            <span className={`size-1.5 rounded-full ${TRANSFER_STATUS[option].dot}`} />
            {TRANSFER_STATUS[option].label}
          </Button>
        ))}
      </div>
    </div>
  );
}

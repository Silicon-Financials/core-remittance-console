"use client";

import { useState } from "react";

import { SearchInput } from "@/components/search-input";
import { Checkbox } from "@/components/ui/checkbox";
import { MAX_ALLOCATIONS } from "@/features/settlement/settlement.rules";
import { formatMinor } from "@/lib/money";
import { DueLabel } from "./due-label";
import type { RecordPaymentForm } from "./use-record-payment";

/** The partner's still-owed items, to tick the transfers a statement names. */
export function ObligationPicker({ form }: { form: RecordPaymentForm }) {
  const [search, setSearch] = useState("");
  const needle = search.trim().toUpperCase();
  const visible = form.outstanding.filter((obligation) => obligation.transfer.reference.includes(needle));
  let pickedTotal = BigInt(0);
  for (const obligation of form.picked) pickedTotal += BigInt(obligation.outstandingMinor);

  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between gap-3 border-b bg-muted/30 px-3 py-2">
        <SearchInput label="Transfer reference" value={search} onChange={setSearch} className="w-auto min-w-0 flex-1 sm:max-w-60" />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {form.picked.length} of {form.outstanding.length}
          {form.picked.length > 0 && <span className="hidden sm:inline"> · {formatMinor(pickedTotal.toString(), form.currency)}</span>}
        </span>
      </div>
      <ul className="no-scrollbar sm:max-h-56 sm:overflow-y-auto sm:mask-b-from-[calc(100%-1.5rem)] sm:pb-4">
        {visible.length === 0 && <li className="px-4 py-6 text-center text-[13px] text-muted-foreground">No outstanding items match.</li>}
        {visible.map((obligation) => {
          const isPicked = form.selectedIds.includes(obligation.id);
          const isFull = !isPicked && form.selectedIds.length >= MAX_ALLOCATIONS;
          return (
            <li key={obligation.id} className="border-b last:border-b-0">
              <label className={`flex items-center gap-3 px-3 py-2.5 text-[13px] hover:bg-muted/40 ${isFull ? "opacity-50" : "cursor-pointer"}`}>
                <Checkbox checked={isPicked} disabled={isFull} onCheckedChange={() => form.toggle(obligation.id)} />
                <span className="min-w-0 flex-1 font-mono text-xs">{obligation.transfer.reference}</span>
                <span className="hidden text-xs sm:block"><DueLabel dueOn={obligation.dueOn} isSettled={false} /></span>
                <span className="w-20 text-right tabular-nums">{formatMinor(obligation.outstandingMinor, obligation.currency)}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { ChevronRightIcon } from "lucide-react";

import { CountryFlag } from "@/components/corridor/country-flag";
import { COUNTRY_NAME } from "@/features/customer/customer.labels";
import { CURRENCY_NAME } from "@/features/currency-limit/currency-limit.labels";
import { corridorsAboveCap } from "@/features/currency-limit/currency-limit.rules";
import type { CurrencyCap } from "@/features/currency-limit/currency-limit.types";
import { formatMinor } from "@/lib/money";

interface LimitRowProps {
  cap: CurrencyCap;
  /** Absent for read-only roles: the row is then plain text. */
  onOpen?: (cap: CurrencyCap) => void;
}

const ROW_CLASS = "grid min-h-[72px] w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-5 py-3 text-start @2xl/limits:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_6rem]";

export function LimitRow({ cap, onOpen }: LimitRowProps) {
  const { currency, limit, corridors } = cap;
  const blocked = limit ? corridorsAboveCap(corridors, BigInt(limit.max24hMinor)) : [];
  const usedBy = corridors.map((corridor) => COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry).join(", ");

  const content = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg bg-muted font-mono text-xs font-medium">{currency}</span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-medium">{CURRENCY_NAME[currency] ?? currency}</span>
          <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            {corridors.length > 0 && (
              <span className="flex -space-x-1">
                {corridors.map((corridor) => <CountryFlag key={corridor.id} country={corridor.originCountry} className="size-3.5 ring-2 ring-card" />)}
              </span>
            )}
            <span className="truncate">{corridors.length > 0 ? usedBy : "No corridor sends in it"}</span>
          </span>
          {limit && (
            <span className="mt-1 block text-xs text-muted-foreground tabular-nums @2xl/limits:hidden">
              {formatMinor(limit.max24hMinor, currency)} a day · {formatMinor(limit.max30dMinor, currency)} over 30 days
            </span>
          )}
          {blocked.length > 0 && (
            <span className="mt-1 block text-xs text-warning-foreground">
              Lower than the largest transfer {blocked.map((corridor) => COUNTRY_NAME[corridor.originCountry] ?? corridor.originCountry).join(", ")} allows
            </span>
          )}
        </span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @2xl/limits:block">
        {limit ? formatMinor(limit.max24hMinor, currency) : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Rolling 24 hours</span>
      </span>
      <span className="hidden text-[13px] leading-tight tabular-nums @2xl/limits:block">
        {limit ? formatMinor(limit.max30dMinor, currency) : "—"}
        <span className="mt-1 block text-xs text-muted-foreground">Rolling 30 days</span>
      </span>
      <span className="flex items-center justify-end gap-2">
        {!limit && <span className="rounded-full bg-warning px-2 py-0.5 text-[11px] font-medium text-warning-foreground">Not set</span>}
        {onOpen && <ChevronRightIcon className="size-4 text-muted-foreground" />}
      </span>
    </>
  );

  if (!onOpen) return <div className={ROW_CLASS}>{content}</div>;
  return (
    <button type="button" onClick={() => onOpen(cap)} className={`${ROW_CLASS} outline-none hover:bg-muted/40 focus-visible:bg-muted/60`}>
      {content}
    </button>
  );
}

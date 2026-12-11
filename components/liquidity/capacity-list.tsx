import { Card } from "@/components/ui/card";
import { availableToPayOut } from "@/features/liquidity/liquidity.rules";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { formatAge } from "@/lib/date";
import { formatMinor } from "@/lib/money";
import { CAPACITY_PARTS, CapacityBar } from "./capacity-bar";

const dotFor = (account: LiquidityAccount) => {
  if (!account.latestBalance) return "bg-muted-foreground";
  if (account.fresh) return "bg-emerald-500";
  return "bg-amber-500";
};

const syncLabel = (account: LiquidityAccount, syncedAt: string | undefined) => {
  if (!syncedAt) return "Waiting for first sync";
  const age = formatAge(syncedAt, Date.now());
  if (account.fresh) return `Synced ${age} ago`;
  return `Stale, synced ${age} ago`;
};

interface CapacityListProps {
  accounts: LiquidityAccount[];
  selectedId: string | null;
  onSelect: (account: LiquidityAccount) => void;
}

export function CapacityList({ accounts, selectedId, onSelect }: CapacityListProps) {
  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <h2 className="text-base font-medium">Payout capacity</h2>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {CAPACITY_PARTS.map((part) => (
            <li key={part.key} className="flex items-center gap-1.5"><span className={`size-2 rounded-xs ${part.fill}`} />{part.label}</li>
          ))}
        </ul>
      </div>
      <ul className="flex flex-col p-1.5">
        {accounts.map((account) => {
          const syncedAt = account.latestBalance?.cutoffAt;
          const available = availableToPayOut(account);
          return (
            <li key={account.id}>
              <button
                type="button"
                aria-pressed={account.id === selectedId}
                onClick={() => onSelect(account)}
                className="flex w-full flex-col gap-3 rounded-xl px-3.5 py-3.5 text-start outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted"
              >
                <span className="flex w-full items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-card text-xs font-semibold">
                    {account.connection.label.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block text-[13px] font-medium">{account.connection.label} · {account.currency}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={`size-1.5 rounded-full ${dotFor(account)}`} />
                      {syncLabel(account, syncedAt)}
                      {account.waitingPayouts > 0 && (
                        <span className="ms-1 rounded-md bg-warning px-1.5 leading-5 text-warning-foreground">{account.waitingPayouts} payouts waiting</span>
                      )}
                    </span>
                  </span>
                  <span className="text-right leading-tight tabular-nums">
                    <span className="block text-base font-semibold">{available === null ? "—" : formatMinor(available, account.currency)}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{available === null ? "not reported yet" : `${account.currency} to pay out`}</span>
                  </span>
                </span>
                {account.latestBalance && <span className="w-full"><CapacityBar account={account} /></span>}
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

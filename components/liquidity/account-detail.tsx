"use client";

import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { availableToPayOut } from "@/features/liquidity/liquidity.rules";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { formatMinor } from "@/lib/money";
import { BalanceHistory } from "./balance-history";
import { UsableGauge } from "./usable-gauge";

interface AccountDetailProps {
  account: LiquidityAccount;
  canEditBuffer: boolean;
  onEditBuffer: () => void;
}

function WaitingForSync({ account }: { account: LiquidityAccount }) {
  return (
    <Card className="gap-3 px-5 py-5">
      <h2 className="text-base font-medium">{account.connection.label} · {account.currency}</h2>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        Waiting for first sync. Payouts through this partner wait until it reports its balance.
      </p>
    </Card>
  );
}

export function AccountDetail({ account, canEditBuffer, onEditBuffer }: AccountDetailProps) {
  if (!account.latestBalance) return <WaitingForSync account={account} />;

  const { currency, latestBalance } = account;
  const availableShown = availableToPayOut(account) ?? "0";
  // A share for the gauge only; the amounts themselves stay digit strings.
  let usablePercent = 0;
  if (Number(latestBalance.reportedMinor) > 0) usablePercent = (Number(availableShown) / Number(latestBalance.reportedMinor)) * 100;
  const difference = latestBalance.estimatedUnexplainedDifferenceMinor ?? "0";
  const hasDifference = difference !== "0";
  const isShort = difference.startsWith("-");

  return (
    <Card className="gap-5 px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-medium">{account.connection.label} · {currency}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Partner reports {formatMinor(latestBalance.reportedMinor, currency)} {currency}
          </p>
        </div>
        {canEditBuffer && <Button variant="outline" size="sm" onClick={onEditBuffer}><PencilIcon />Buffer</Button>}
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-muted/50 px-3 py-2">
        <UsableGauge percent={usablePercent} />
        <dl className="flex flex-col gap-2.5 text-[13px]">
          <div>
            <dt className="text-xs text-muted-foreground">Available to pay out</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatMinor(availableShown, currency)} {currency}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Safety buffer</dt>
            <dd className="mt-0.5 tabular-nums">{formatMinor(account.bufferMinor, currency)} {currency}</dd>
          </div>
        </dl>
      </div>

      {hasDifference && (
        <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
          The partner reports {formatMinor(difference.replace("-", ""), currency)} {currency} {isShort ? "less" : "more"} than we expect. Reconciliation explains it once statements arrive.
        </p>
      )}

      <BalanceHistory account={account} />
    </Card>
  );
}

"use client";

import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { canEditBuffer } from "@/features/liquidity/liquidity.rules";
import { sampleBalanceHistory, samplePayoutPace } from "@/features/liquidity/liquidity.sample";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { formatMinor } from "@/lib/money";
import { useBureau } from "@/features/workspace/workspace.hooks";
import { BalanceHistory } from "./balance-history";
import { UsableGauge } from "./usable-gauge";

// Payouts are in dalasi: 100 bututs each.
const toMajor = (minor: string) => Number(minor) / 100;

interface AccountDetailProps {
  account: LiquidityAccount;
  onEditBuffer: () => void;
}

function NoBalanceFeed({ account }: { account: LiquidityAccount }) {
  return (
    <Card className="gap-3 px-5 py-5">
      <h2 className="text-base font-medium">{account.connection.label}</h2>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        This partner does not report its balance, so the dashboard cannot tell how much float is left. Check and top up the balance in the partner&apos;s own dashboard.
      </p>
      <dl className="rounded-xl bg-muted/50 px-4 py-3 text-[13px]">
        <dt className="text-xs text-muted-foreground">Payouts in progress</dt>
        <dd className="mt-0.5 tabular-nums">{formatMinor(account.activeReservedMinor, account.currency)} {account.currency}</dd>
      </dl>
    </Card>
  );
}

export function AccountDetail({ account, onEditBuffer }: AccountDetailProps) {
  const { role } = useBureau();
  if (!account.latestBalance) return <NoBalanceFeed account={account} />;

  const { currency, latestBalance } = account;
  const reported = toMajor(latestBalance?.reportedMinor ?? "0");
  const available = toMajor(account.availableMinor ?? "0");
  const usablePercent = reported > 0 ? (available / reported) * 100 : 0;
  const pace = samplePayoutPace(account);
  let runway = "No payouts today";
  if (pace > 0 && available / pace < 1) runway = "Less than an hour";
  if (pace > 0 && available / pace >= 1) runway = `About ${Math.floor(available / pace)} hours`;
  const difference = latestBalance?.estimatedUnexplainedDifferenceMinor ?? "0";
  const hasDifference = difference !== "0";

  return (
    <Card className="gap-5 px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-medium">{account.connection.label} · {currency}</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">
            Partner reports {formatMinor(latestBalance?.reportedMinor ?? "0", currency)} {currency}
          </p>
        </div>
        {canEditBuffer(role) && (
          <Button variant="outline" size="sm" onClick={onEditBuffer}><PencilIcon />Buffer</Button>
        )}
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-muted/50 px-3 py-2">
        <UsableGauge percent={usablePercent} />
        <dl className="flex flex-col gap-2.5 text-[13px]">
          <div>
            <dt className="text-xs text-muted-foreground">Runway at today&apos;s pace</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{runway}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Safety buffer</dt>
            <dd className="mt-0.5 tabular-nums">{formatMinor(account.bufferMinor, currency)} {currency}</dd>
          </div>
        </dl>
      </div>

      {hasDifference && (
        <p className="rounded-lg bg-warning px-3 py-2 text-[13px] text-warning-foreground">
          The partner reports {formatMinor(difference.replace("-", ""), currency)} {currency} {difference.startsWith("-") ? "less" : "more"} than we expect. Reconciliation explains it once statements arrive.
        </p>
      )}

      <div>
        <h3 className="text-sm font-medium">Balance, last 24 hours</h3>
        <div className="mt-2"><BalanceHistory points={sampleBalanceHistory(account)} bufferMajor={toMajor(account.bufferMinor)} /></div>
      </div>
    </Card>
  );
}

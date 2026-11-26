import { PanelEmpty } from "@/components/panel-empty";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { sampleTopUps } from "@/features/liquidity/liquidity.sample";
import type { LiquidityAccount } from "@/features/liquidity/liquidity.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

const HEAD = "h-10 px-4 text-xs font-normal tracking-wide text-muted-foreground";

export function TopUpList({ account }: { account: LiquidityAccount }) {
  const topUps = sampleTopUps(account);

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b px-5 py-4">
        <h2 className="text-base font-medium">Top-ups · {account.connection.label}</h2>
        <p className="text-xs text-muted-foreground">Seen as rises in the partner&apos;s balance</p>
      </div>
      {topUps.length === 0 ? (
        <PanelEmpty title="No top-ups to show" detail="This partner does not report a balance, so top-ups cannot be seen here." />
      ) : (
        <Table className="text-[13px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={HEAD}>Seen</TableHead>
              <TableHead className={`${HEAD} text-right`}>Added</TableHead>
              <TableHead className={`${HEAD} text-right`}>Balance after</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topUps.map((topUp) => (
              <TableRow key={topUp.id} className="last:border-0">
                <TableCell className="px-4 py-3 tabular-nums">
                  {formatDay(topUp.seenAt)} <span className="ms-1 text-muted-foreground">{formatTime(topUp.seenAt)}</span>
                </TableCell>
                <TableCell className="px-4 text-right text-emerald-700 tabular-nums dark:text-emerald-400">
                  +{formatMinor(topUp.amountMinor, account.currency)}
                </TableCell>
                <TableCell className="px-4 text-right tabular-nums">
                  {formatMinor(topUp.balanceAfterMinor, account.currency)} <span className="text-muted-foreground">{account.currency}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

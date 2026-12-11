import { PanelEmpty } from "@/components/panel-empty";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ACCOUNT, LEDGER_EVENT } from "@/features/ledger/ledger.labels";
import type { TransferDetail, TransferJournal } from "@/features/transfer/transfer.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

const HEAD = "h-9 px-3 font-normal text-muted-foreground";

export function TransferLedger({ transfer }: { transfer: TransferDetail }) {
  const journals = transfer.journals ?? [];
  const isCashPaid = journals.some((journal) => journal.eventType === "CASH_PAID_OUT");
  // A funded cash pickup has its collection entry only; the payout entry posts on the teller's confirm.
  const isAwaitingPickup = transfer.quote.payoutMethod === "CASH_PICKUP" && transfer.status === "FUNDED" && !isCashPaid;

  if (journals.length === 0) {
    return <PanelEmpty title="No ledger entries yet" detail="Entries are posted once the customer's payment is collected." />;
  }

  return (
    <div className="flex flex-col gap-5">
      {isAwaitingPickup && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Cash has not been paid out. Its entry is posted when a teller confirms the pickup.
        </p>
      )}
      {journals.map((journal) => <JournalTable key={journal.id} journal={journal} />)}
    </div>
  );
}

function JournalTable({ journal }: { journal: TransferJournal }) {
  // Totals of the rows on screen, one per currency: amounts in different currencies never add up.
  const totals = new Map<string, { debit: bigint; credit: bigint }>();
  for (const posting of journal.postings) {
    const total = totals.get(posting.currency) ?? { debit: BigInt(0), credit: BigInt(0) };
    if (posting.side === "DEBIT") total.debit += BigInt(posting.amountMinor);
    if (posting.side === "CREDIT") total.credit += BigInt(posting.amountMinor);
    totals.set(posting.currency, total);
  }

  return (
    <section>
      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
        <p className="font-medium">{LEDGER_EVENT[journal.eventType]}</p>
        <p className="text-xs text-muted-foreground tabular-nums">{formatDay(journal.occurredAt)}, {formatTime(journal.occurredAt)}</p>
      </div>
      <div className="rounded-xl border">
        <Table className="text-[13px]">
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className={HEAD}>Account</TableHead>
              <TableHead className={HEAD}>Currency</TableHead>
              <TableHead className={`${HEAD} text-right`}>Debit</TableHead>
              <TableHead className={`${HEAD} text-right`}>Credit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {journal.postings.map((posting) => {
              const amount = formatMinor(posting.amountMinor, posting.currency);
              return (
                <TableRow key={posting.id}>
                  <TableCell className="px-3 py-2.5">
                    <p>{ACCOUNT[posting.accountCode].name}</p>
                    {posting.heldWith && <p className="mt-0.5 text-xs text-muted-foreground">{posting.heldWith}</p>}
                  </TableCell>
                  <TableCell className="px-3 text-muted-foreground">{posting.currency}</TableCell>
                  <TableCell className="px-3 text-right tabular-nums">{posting.side === "DEBIT" ? amount : ""}</TableCell>
                  <TableCell className="px-3 text-right tabular-nums">{posting.side === "CREDIT" ? amount : ""}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
          <TableFooter className="bg-muted/20">
            {[...totals].map(([currency, total]) => (
              <TableRow key={currency} className="hover:bg-transparent">
                <TableCell className="px-3 py-2 text-xs font-normal text-muted-foreground">Total</TableCell>
                <TableCell className="px-3 text-xs font-normal text-muted-foreground">{currency}</TableCell>
                <TableCell className="px-3 text-right tabular-nums">{formatMinor(total.debit.toString(), currency)}</TableCell>
                <TableCell className="px-3 text-right tabular-nums">{formatMinor(total.credit.toString(), currency)}</TableCell>
              </TableRow>
            ))}
          </TableFooter>
        </Table>
      </div>
    </section>
  );
}

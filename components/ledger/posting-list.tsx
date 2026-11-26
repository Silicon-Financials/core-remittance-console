import Link from "next/link";

import { LEDGER_EVENT } from "@/features/ledger/ledger.labels";
import type { LedgerPosting } from "@/features/ledger/ledger.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

export function PostingList({ postings }: { postings: LedgerPosting[] }) {
  return (
    <table className="mt-2 w-full text-[13px]">
      <thead>
        <tr className="text-xs text-muted-foreground">
          <th className="py-2 text-start font-normal">Entry</th>
          <th className="py-2 text-end font-normal">Debit</th>
          <th className="py-2 text-end font-normal">Credit</th>
        </tr>
      </thead>
      <tbody>
        {postings.map((posting) => {
          const amount = formatMinor(posting.amountMinor, posting.currency);
          return (
            <tr key={posting.id} className="border-t">
              <td className="py-2.5 pe-3 leading-tight">
                <p>{LEDGER_EVENT[posting.eventType]}</p>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  {formatDay(posting.occurredAt)}, {formatTime(posting.occurredAt)}
                  {posting.transfer && (
                    <Link href="/transfers" className="ms-2 font-mono hover:text-foreground">{posting.transfer.reference}</Link>
                  )}
                </p>
              </td>
              <td className="py-2.5 text-end tabular-nums">{posting.side === "DEBIT" ? amount : ""}</td>
              <td className="py-2.5 ps-4 text-end tabular-nums">{posting.side === "CREDIT" ? amount : ""}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

import { PanelEmpty } from "@/components/panel-empty";
import { OPERATION_KIND, OPERATION_STATUS } from "@/features/transfer/transfer.labels";
import type { TransferOperation } from "@/features/transfer/transfer.types";
import { formatDay, formatTime } from "@/lib/date";
import { formatMinor } from "@/lib/money";

export function TransferOperations({ operations }: { operations: TransferOperation[] }) {
  if (operations.length === 0) {
    return <PanelEmpty title="No partner operations" detail="They start once the customer begins funding." />;
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {operations.map((operation) => (
        <li key={operation.id} className="rounded-xl border p-3.5 text-[13px]">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">{OPERATION_KIND[operation.kind]}</p>
            <p className="tabular-nums">{formatMinor(operation.amountMinor, operation.currency)} {operation.currency}</p>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-2 text-foreground">
              <span className={`size-1.5 rounded-full ${OPERATION_STATUS[operation.status].dot}`} />
              {OPERATION_STATUS[operation.status].label}
            </span>
            <span className="font-mono">{operation.externalRef}</span>
            <span className="tabular-nums">{formatDay(operation.createdAt)}, {formatTime(operation.createdAt)}</span>
          </div>
          {operation.failureReason && <p className="mt-2.5 rounded-lg bg-critical px-2.5 py-1.5 text-xs text-critical-foreground">{operation.failureReason}</p>}
          {operation.settlement && (
            <p className="mt-2.5 border-t border-dashed pt-2.5 text-xs text-muted-foreground">
              <span className="text-foreground tabular-nums">{formatMinor(operation.settlement.outstandingMinor, operation.settlement.currency)} {operation.settlement.currency}</span>
              {" "}to settle by {formatDay(operation.settlement.dueOn)}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

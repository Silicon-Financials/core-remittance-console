import { TRANSFER_STATUS } from "@/features/transfer/transfer.labels";
import type { TransferStatus } from "@/features/transfer/transfer.types";

/** Dot and text, for table rows. */
export function TransferStatusLabel({ status }: { status: TransferStatus }) {
  const { label, dot } = TRANSFER_STATUS[status];
  return (
    <span className="flex items-center gap-2">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

/** Tinted badge, for a single record. */
export function TransferStatusBadge({ status }: { status: TransferStatus }) {
  const { label, badge } = TRANSFER_STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 text-[13px] leading-6 font-medium ${badge}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

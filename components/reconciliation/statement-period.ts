import type { PartnerStatement } from "@/features/reconciliation/reconciliation.types";
import { formatDay, formatTime } from "@/lib/date";

/** A statement covers any complete period the partner chose, so both ends are shown. */
export const formatPeriod = (statement: PartnerStatement) => {
  const start = `${formatDay(statement.periodStart)} ${formatTime(statement.periodStart)}`;
  const end = `${formatDay(statement.periodEnd)} ${formatTime(statement.periodEnd)}`;
  return `${start} – ${end}`;
};

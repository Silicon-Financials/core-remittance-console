import type { SettlementSide } from "./settlement.types";

export const SIDE: Record<SettlementSide, { label: string; short: string; tone: string }> = {
  RECEIVABLE: { label: "Owes you", short: "Receivable", tone: "bg-emerald-500" },
  PAYABLE: { label: "You owe", short: "Payable", tone: "bg-indigo-500" },
};

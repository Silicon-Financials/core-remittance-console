import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { CaseAction } from "./reconciliation.types";

export const CASE_ACTIONS: Record<CaseAction, ConfirmCopy> = {
  APPLY: {
    title: "Apply the partner's result?",
    description: "Our record takes the result on the statement, like a late partner callback. A success can move the transfer on.",
    confirmLabel: "Apply result",
    reasons: ["Statement is final for this period", "Confirmed with partner support"],
  },
  DISMISS: {
    title: "Dismiss this case?",
    description: "Only when it was never a real difference. A real mismatch stays open until it is corrected.",
    confirmLabel: "Dismiss case",
    reasons: ["Reported in the next period", "Partner confirmed a statement error", "Test transaction"],
  },
};

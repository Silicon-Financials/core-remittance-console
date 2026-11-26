import type { ConfirmCopy } from "@/components/confirm-dialog";

export type TransferAction = "cancel" | "retry";

export const TRANSFER_ACTIONS: Record<TransferAction, ConfirmCopy> = {
  cancel: {
    title: "Cancel this transfer?",
    description: "The customer can no longer fund it. This cannot be undone.",
    confirmLabel: "Cancel transfer",
    isDestructive: true,
    reasons: ["Customer asked to cancel", "Duplicate transfer", "Suspected fraud"],
  },
  retry: {
    title: "Retry the payout?",
    description: "A new payout goes to the same beneficiary.",
    confirmLabel: "Retry payout",
    reasons: ["Beneficiary details corrected", "Partner issue resolved"],
  },
};

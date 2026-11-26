import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { KycDecision } from "./kyc.types";

// The reason stays internal; the customer only ever sees the message their app shows.
export const KYC_DECISIONS: Record<KycDecision, ConfirmCopy> = {
  APPROVED: {
    title: "Approve this customer?",
    description: "They can quote and send straight away.",
    confirmLabel: "Approve",
  },
  CHANGES_REQUESTED: {
    title: "Ask for changes?",
    description: "The customer is asked to fix the file and submit again.",
    confirmLabel: "Request changes",
    reasons: ["ID photo unreadable", "ID expired", "Selfie does not match ID", "Name differs from ID"],
  },
  REJECTED: {
    title: "Reject this customer?",
    description: "They cannot send through this bureau. This cannot be undone.",
    confirmLabel: "Reject",
    isDestructive: true,
    reasons: ["Forged document", "Sanctions match", "Duplicate account"],
  },
};

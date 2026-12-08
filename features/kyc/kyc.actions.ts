import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { KycDecision } from "./kyc.types";

/** Whether the decision asks for a message to the customer. Same rule as the API's kycDecisionSchema. */
export type CustomerMessageRule = "HIDDEN" | "REQUIRED" | "OPTIONAL";

interface DecisionCopy extends ConfirmCopy {
  customerMessage: CustomerMessageRule;
}

// The reason stays in the audit log; the customer only ever sees the message.
export const KYC_DECISIONS: Record<KycDecision, DecisionCopy> = {
  APPROVED: {
    title: "Approve this customer?",
    description: "They can start sending straight away.",
    confirmLabel: "Approve",
    customerMessage: "HIDDEN",
  },
  CHANGES_REQUESTED: {
    title: "Ask for changes?",
    description: "The customer is asked to fix the file and submit again.",
    confirmLabel: "Request changes",
    reasons: ["ID photo unreadable", "ID expired", "Selfie does not match ID", "Name differs from ID"],
    customerMessage: "REQUIRED",
  },
  REJECTED: {
    title: "Reject this customer?",
    description: "They cannot send through this bureau. This cannot be undone.",
    confirmLabel: "Reject",
    isDestructive: true,
    reasons: ["Forged document", "Sanctions match", "Duplicate account"],
    customerMessage: "OPTIONAL",
  },
};

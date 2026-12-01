import type { KybDecision, KybQueueItem } from "./kyb.types";

export const QUEUE_TABS: { value: KybQueueItem["status"]; label: string }[] = [
  { value: "PENDING_REVIEW", label: "To review" },
  { value: "CHANGES_REQUESTED", label: "Changes asked" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

interface DecisionCopy {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive: boolean;
  /** Internal, kept in the audit log only; the API requires one unless approving. */
  reasons: string[] | null;
  /** What the bureau reads on its verification page. */
  messageLabel: string;
  messagePlaceholder: string;
  /** The bureau can't fix what it isn't told, so asking for changes needs a message. */
  isMessageRequired: boolean;
}

export const KYB_DECISION: Record<KybDecision, DecisionCopy> = {
  APPROVED: {
    title: "Approve this bureau?",
    description: "Its verification is complete. Going live is a separate switch on the bureau’s page.",
    confirmLabel: "Approve",
    isDestructive: false,
    reasons: null,
    messageLabel: "Message to the bureau (optional)",
    messagePlaceholder: "e.g. Everything checks out. Welcome aboard.",
    isMessageRequired: false,
  },
  CHANGES_REQUESTED: {
    title: "Ask for changes?",
    description: "The bureau can edit and send it again. Say exactly what to fix.",
    confirmLabel: "Ask for changes",
    isDestructive: false,
    reasons: ["Document unclear", "Details don’t match documents", "Document expired", "Missing information"],
    messageLabel: "What the bureau needs to fix",
    messagePlaceholder: "e.g. The operating licence photo is cut off, so the expiry date isn’t visible. Please upload a full copy.",
    isMessageRequired: true,
  },
  REJECTED: {
    title: "Reject this bureau?",
    description: "This is final: the bureau can’t send it again. Use it only when changes wouldn’t help.",
    confirmLabel: "Reject",
    isDestructive: true,
    reasons: ["Licence not valid", "Failed due diligence", "Suspected fraud"],
    messageLabel: "Message to the bureau (optional)",
    messagePlaceholder: "Kept short and factual; the internal reason stays private.",
    isMessageRequired: false,
  },
};

// Same bound as the API's bureauMessage.
export const MAX_BUREAU_MESSAGE = 500;

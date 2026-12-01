import type { ConfirmCopy } from "@/components/confirm-dialog";

export const SUBMIT_KYB: ConfirmCopy = {
  title: "Send for review?",
  description: "Gomindz will check your details and documents. You can’t change anything while it’s in review.",
  confirmLabel: "Send for review",
};

export const REMOVE_DOCUMENT: ConfirmCopy = {
  title: "Remove this file?",
  description: "It hasn’t been sent yet, so it’s deleted for good. You can upload another one.",
  confirmLabel: "Remove file",
  isDestructive: true,
};

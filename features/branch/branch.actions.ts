import type { ConfirmCopy } from "@/components/confirm-dialog";

export const PAUSE_BRANCH: ConfirmCopy = {
  title: "Pause this branch?",
  description: "Pausing this branch stops new pickups here. Existing claims can still be confirmed.",
  confirmLabel: "Pause branch",
  isDestructive: true,
};

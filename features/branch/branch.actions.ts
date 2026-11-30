import type { ConfirmCopy } from "@/components/confirm-dialog";

export const PAUSE_BRANCH: ConfirmCopy = {
  title: "Pause this branch?",
  description: "Staff there can’t pay out cash until it’s turned back on. Customers can still collect at your other branches.",
  confirmLabel: "Pause branch",
  isDestructive: true,
};

// Cash pickup routes need an active branch in the country, so the last one stops them all.
export const PAUSE_LAST_BRANCH: ConfirmCopy = {
  title: "Pause your last open branch?",
  description: "With no branch open, customers can’t be offered cash pickup at all until one is turned back on.",
  confirmLabel: "Pause branch",
  isDestructive: true,
};

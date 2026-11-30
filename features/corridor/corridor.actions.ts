import type { ConfirmCopy } from "@/components/confirm-dialog";

export const TURN_OFF_ROUTE: ConfirmCopy = {
  title: "Turn this route off?",
  description: "New transfers can't use it until it is turned on again, which checks both partners afresh.",
  confirmLabel: "Turn off",
  isDestructive: true,
};

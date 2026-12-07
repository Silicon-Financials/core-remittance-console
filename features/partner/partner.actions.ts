import type { ConfirmCopy } from "@/components/confirm-dialog";

// Says nothing about transfers already under way: some of their steps still need an active connection.
export const PAUSE_PARTNER: ConfirmCopy = {
  title: "Pause this partner?",
  description: "It stops new transfers from using routes that rely on this partner. You can turn it back on at any time.",
  confirmLabel: "Pause partner",
  isDestructive: true,
};

import type { ConfirmCopy } from "@/components/confirm-dialog";

export const PAUSE_PARTNER: ConfirmCopy = {
  title: "Pause this partner?",
  description: "New transfers stop using it straight away. Transfers already under way finish as normal. You can turn it back on at any time.",
  confirmLabel: "Pause partner",
  isDestructive: true,
};

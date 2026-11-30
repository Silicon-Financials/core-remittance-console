import type { ConfirmCopy } from "@/components/confirm-dialog";

const REASONS = ["Rate moved", "Published in error", "Partner cost changed"];

export const WITHDRAW_PRICE: ConfirmCopy = {
  title: "Withdraw this price?",
  description: "Customers stop being quoted at once. The price before it does not come back, so this route offers nothing until you publish a new one. Withdrawal is final.",
  confirmLabel: "Withdraw price",
  isDestructive: true,
  reasons: REASONS,
};

// The API still lets a withdrawn version take over once it starts, so it ends the price before it.
export const WITHDRAW_SCHEDULED_PRICE: ConfirmCopy = {
  title: "Withdraw this scheduled price?",
  description: "It will never be quoted. When its start time comes, the current price stops too, unless a newer price is published first. Withdrawal is final.",
  confirmLabel: "Withdraw price",
  isDestructive: true,
  reasons: REASONS,
};

import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { PickupOutcome } from "./cash-pickup.types";

export type PickupAction = "confirm" | "release" | "record";

export const PICKUP_ACTIONS: Record<PickupAction, ConfirmCopy & { outcome: PickupOutcome }> = {
  confirm: {
    title: "Cash handed over?",
    description: "Confirm only once the beneficiary has counted the cash. This marks the transfer paid.",
    confirmLabel: "Yes, cash handed over",
    outcome: "CONFIRMED",
  },
  release: {
    title: "Release this claim?",
    description: "Only when no cash was handed over. The transfer can then be claimed again.",
    confirmLabel: "Release claim",
    isDestructive: true,
    outcome: "RELEASED",
    reasons: ["Beneficiary did not come", "ID did not match", "Claimed by mistake"],
  },
  record: {
    title: "Record as paid?",
    description: "Use this when the cash was handed over but never confirmed. It marks the transfer paid.",
    confirmLabel: "Record as paid",
    outcome: "CONFIRMED",
    reasons: ["Handed over, not confirmed", "Claimant unavailable to confirm"],
  },
};

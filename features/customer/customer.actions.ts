import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { CustomerStatus } from "./customer.types";

export const CUSTOMER_ACTIONS: Record<CustomerStatus, ConfirmCopy> = {
  // Keyed by the current status: an active customer is suspended, a suspended one reactivated.
  ACTIVE: {
    title: "Suspend this customer?",
    description: "They cannot sign in, quote or send until reactivated. Transfers already funded continue.",
    confirmLabel: "Suspend customer",
    isDestructive: true,
    reasons: ["Suspected fraud", "Sanctions match under review", "Customer request"],
  },
  SUSPENDED: {
    title: "Reactivate this customer?",
    description: "They can sign in and send again.",
    confirmLabel: "Reactivate customer",
    reasons: ["Review cleared", "Customer request"],
  },
};

import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { BureauStanding } from "./bureau.rules";
import type { BureauAction } from "./bureau.types";

export const BUREAU_STANDING: Record<BureauStanding, { label: string; dot: string; tone: string }> = {
  LIVE: { label: "Live", dot: "bg-emerald-500", tone: "bg-success text-success-foreground" },
  READY: { label: "Ready to go live", dot: "bg-sky-500", tone: "bg-neutral text-neutral-foreground" },
  IN_REVIEW: { label: "Verification in review", dot: "bg-amber-500", tone: "bg-warning text-warning-foreground" },
  SETTING_UP: { label: "Setting up", dot: "bg-muted-foreground/50", tone: "bg-neutral text-neutral-foreground" },
  SUSPENDED: { label: "Suspended", dot: "bg-red-500", tone: "bg-critical text-critical-foreground" },
};

// The API takes a reason for an app's status change, both ways.
export const APP_TURN_OFF: ConfirmCopy = {
  title: "Turn this app off?",
  description: "Customers using it can’t quote or send until it’s turned back on.",
  confirmLabel: "Turn off",
  isDestructive: true,
  reasons: ["App retired", "Security concern", "Requested by the bureau"],
};

export const APP_TURN_ON: ConfirmCopy = {
  title: "Turn this app on?",
  description: "Customers can quote and send through it straight away.",
  confirmLabel: "Turn on",
  reasons: ["Launch", "Concern resolved", "Requested by the bureau"],
};

// Every one of these takes an audit reason, as the API requires.
export const BUREAU_ACTION: Record<BureauAction, ConfirmCopy> = {
  SUSPEND: {
    title: "Suspend this bureau?",
    description: "Its staff and customers can’t use it until it’s reactivated. Nothing is deleted.",
    confirmLabel: "Suspend bureau",
    isDestructive: true,
    reasons: ["Compliance concern", "Unpaid fees", "Requested by the bureau"],
  },
  REACTIVATE: {
    title: "Reactivate this bureau?",
    description: "Its staff and customers can sign in and work again straight away.",
    confirmLabel: "Reactivate",
    reasons: ["Concern resolved", "Fees paid", "Requested by the bureau"],
  },
  GO_LIVE: {
    title: "Switch this bureau live?",
    description: "It can take real transfers with real money from now on.",
    confirmLabel: "Go live",
    reasons: ["Verification approved", "Partner accounts confirmed"],
  },
  STOP_LIVE: {
    title: "Take this bureau off live?",
    description: "New real transfers stop at once. Transfers already under way finish as normal.",
    confirmLabel: "Stop live",
    isDestructive: true,
    reasons: ["Compliance concern", "Partner issue", "Requested by the bureau"],
  },
};

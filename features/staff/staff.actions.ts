import type { ConfirmCopy } from "@/components/confirm-dialog";
import type { Branch } from "@/features/branch/branch.types";
import { ROLE_LABEL } from "./staff.labels";
import type { StaffChange } from "./staff.types";

const REASONS = ["Changed duties", "Moved branch", "Left the bureau"];

export const CHANGE_ROLE: ConfirmCopy = {
  title: "Change this person’s role?",
  description: "What they can see and do changes the next time they load a page.",
  confirmLabel: "Change role",
  reasons: REASONS,
};

// Only Operations pays cash, so the API drops the branch on any other role.
export const CHANGE_ROLE_LEAVES_BRANCH: ConfirmCopy = {
  ...CHANGE_ROLE,
  description: "They also leave their branch and stop paying out cash there. What they can see changes the next time they load a page.",
};

export const MOVE_BRANCH: ConfirmCopy = {
  title: "Change their branch?",
  description: "Cash they pay out from now on comes from the new branch’s till.",
  confirmLabel: "Change branch",
  reasons: REASONS,
};

export const REMOVE_MEMBER: ConfirmCopy = {
  title: "Remove from the bureau?",
  description: "They lose access straight away. Their past work stays on record. To bring them back, send a new invitation.",
  confirmLabel: "Remove",
  isDestructive: true,
  reasons: REASONS,
};

// The API calls this revoke and takes no reason.
export const CANCEL_INVITE: ConfirmCopy = {
  title: "Cancel this invitation?",
  description: "The link in their email stops working. You can invite them again at any time.",
  confirmLabel: "Cancel invitation",
  isDestructive: true,
};

/** The confirmation copy and one-line summary for a pending staff change. */
export const describeChange = (change: StaffChange, branches: Branch[]): { copy: ConfirmCopy; summary: string } => {
  const name = change.member.user.name;
  if (change.kind === "ROLE") {
    const leavesBranch = change.member.branch !== null && change.role !== "OPERATIONS";
    return {
      copy: leavesBranch ? CHANGE_ROLE_LEAVES_BRANCH : CHANGE_ROLE,
      summary: `${name}: ${ROLE_LABEL[change.member.role]} → ${ROLE_LABEL[change.role]}`,
    };
  }
  if (change.kind === "BRANCH") {
    const target = branches.find((branch) => branch.id === change.branchId);
    return { copy: MOVE_BRANCH, summary: `${name}: ${change.member.branch?.name ?? "No branch"} → ${target?.name ?? "No branch"}` };
  }
  return { copy: REMOVE_MEMBER, summary: `${name} · ${change.member.user.email}` };
};

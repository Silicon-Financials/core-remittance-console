import type { ConfirmCopy } from "@/components/confirm-dialog";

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

import type { WorkspaceSession } from "./shell.types";

// Stand-in for the bureau, branch and admin parts until the workspace slice is wired; the user comes from useSession.
export const SAMPLE_SESSION: WorkspaceSession = {
  bureau: { name: "Sample Bureau", role: "ADMIN", kybStatus: "NOT_STARTED", kybCompleted: 4 },
  branch: { id: "branch-1", code: "BJL", name: "Banjul" },
  isPlatformAdmin: true,
};

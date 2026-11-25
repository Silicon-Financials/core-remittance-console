import type { WorkspaceSession } from "./shell.types";

// Stand-in until auth is wired; delete with that slice.
export const SAMPLE_SESSION: WorkspaceSession = {
  user: { id: "user-1", name: "Awa Ceesay", email: "awa@example.com", initials: "AC" },
  bureau: { name: "Sample Bureau", role: "ADMIN", kybStatus: "NOT_STARTED", kybCompleted: 4 },
  branch: { id: "branch-1", code: "BJL", name: "Banjul" },
  isPlatformAdmin: true,
};

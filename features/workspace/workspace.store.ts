import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WorkspaceStore {
  // Keyed by user id, so the next person on this browser never inherits a bureau choice.
  tenantIdByUser: Record<string, string>;
  saveTenantId: (userId: string, tenantId: string) => void;
}

// Only a preference: the API decides which bureaus exist, and an unknown id is ignored.
export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set) => ({
      tenantIdByUser: {},
      saveTenantId: (userId, tenantId) =>
        set((state) => ({ tenantIdByUser: { ...state.tenantIdByUser, [userId]: tenantId } })),
    }),
    { name: "console-workspace" },
  ),
);

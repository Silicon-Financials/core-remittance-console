import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { throwIfFailed } from "@/features/auth/auth.hooks";
import { toast } from "@/lib/toast";
import type { AccountSession } from "./account.types";

const SESSIONS_KEY = ["account-sessions"];

/**
 * The signed-in person's own devices; Better Auth scopes these to the caller.
 * Null when the session is over a day old: Better Auth lists devices only for a fresh sign-in.
 */
export const useAccountSessions = () =>
  useQuery({
    queryKey: SESSIONS_KEY,
    queryFn: async (): Promise<AccountSession[] | null> => {
      const { data, error } = await authClient.listSessions();
      if (error?.code === "SESSION_NOT_FRESH") return null;
      throwIfFailed(error);
      return (data ?? []).map((session) => ({
        id: session.id,
        token: session.token,
        createdAt: new Date(session.createdAt).toISOString(),
        updatedAt: new Date(session.updatedAt).toISOString(),
        expiresAt: new Date(session.expiresAt).toISOString(),
        ipAddress: session.ipAddress ?? null,
        userAgent: session.userAgent ?? null,
      }));
    },
  });

/** Better Auth refreshes its own session store after this, so the header and profile pick up the new name. */
export const useUpdateName = () =>
  useMutation({
    mutationFn: async (name: string) => {
      const { error } = await authClient.updateUser({ name });
      throwIfFailed(error);
    },
    onSuccess: () => toast.success("Name saved"),
  });

export const useChangePassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ currentPassword, newPassword, revokeOtherSessions }: { currentPassword: string; newPassword: string; revokeOtherSessions: boolean }) => {
      const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions });
      throwIfFailed(error);
    },
    onSuccess: () => {
      toast.success("Password changed");
      return queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
    },
  });
};

export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (token: string) => {
      const { error } = await authClient.revokeSession({ token });
      throwIfFailed(error);
    },
    onSuccess: () => {
      toast.success("Device signed out");
      return queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
    },
  });
};

export const useRevokeOtherSessions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.revokeOtherSessions();
      throwIfFailed(error);
    },
    onSuccess: () => {
      toast.success("Signed out of all other devices");
      return queryClient.invalidateQueries({ queryKey: SESSIONS_KEY });
    },
  });
};

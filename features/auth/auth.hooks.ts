import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { AcceptedInvitation, InvitationPreview, RegisterFromInvitationInput, SignInInput } from "./auth.types";

interface AuthFailure {
  message?: string;
  status: number;
}

// Better Auth returns its errors instead of throwing; React Query needs a throw to run the global error toast.
export const throwIfFailed = (error: AuthFailure | null) => {
  if (error) throw new Error(error.message ?? "Something went wrong");
};

// Better Auth resolves a relative callback against the API's host, so links back to the console are absolute.
const consoleUrl = (path: string) => `${window.location.origin}${path}`;

export const useSession = () => authClient.useSession();

/** An unverified account is an outcome the screen handles, not an error to toast. */
export const useSignIn = () => {
  return useMutation({
    mutationFn: async ({ email, password }: SignInInput) => {
      const { error } = await authClient.signIn.email({ email, password });
      if (error?.code === "EMAIL_NOT_VERIFIED") return "unverified" as const;
      throwIfFailed(error);
      return "signed-in" as const;
    },
    onSuccess: (outcome) => {
      if (outcome === "signed-in") toast.success("Signed in");
    },
  });
};

export const useSignOut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      throwIfFailed(error);
    },
    onSuccess: () => {
      // The next person on this browser must not see this user's cached bureau data.
      queryClient.clear();
      toast.success("Signed out");
    },
  });
};

/** `returnPath` is where the emailed link lands after verifying, e.g. /sign-in or /invite/<token>. */
export const useSendVerificationEmail = () => {
  return useMutation({
    mutationFn: async ({ email, returnPath }: { email: string; returnPath: string }) => {
      const { error } = await authClient.sendVerificationEmail({ email, callbackURL: consoleUrl(returnPath) });
      throwIfFailed(error);
    },
    onSuccess: () => toast.success("Confirmation email sent"),
  });
};

export const useRequestPasswordReset = () => {
  return useMutation({
    // Unknown emails also succeed, so only a rate limit or an outage reaches the error toast.
    mutationFn: async (email: string) => {
      const { error } = await authClient.requestPasswordReset({ email, redirectTo: consoleUrl("/reset-password") });
      throwIfFailed(error);
    },
    onSuccess: () => toast.success("Reset link sent"),
  });
};

/** The password rules already passed client-side, so a 400 can only mean the token. */
export const useResetPassword = () => {
  return useMutation({
    mutationFn: async ({ token, newPassword }: { token: string; newPassword: string }) => {
      const { error } = await authClient.resetPassword({ token, newPassword });
      if (error?.status === 400) return "invalid-token" as const;
      throwIfFailed(error);
      return "changed" as const;
    },
    onSuccess: (outcome) => {
      if (outcome === "changed") toast.success("Password changed");
    },
  });
};

export const useInvitationPreview = (token: string) => {
  return useQuery({
    queryKey: ["invitation", token],
    queryFn: () => axiosInstance.get<{ data: InvitationPreview }>(`/invitations/${token}`).then((r) => r.data.data),
    enabled: !!token,
    // A 404 or expired invite won't fix itself on retry.
    retry: false,
  });
};

/** Registering verifies the email and accepts the invite server-side; signing in here gives the session. */
export const useRegisterFromInvitation = () => {
  return useMutation({
    mutationFn: async ({ email, ...input }: RegisterFromInvitationInput & { email: string }) => {
      await axiosInstance.post<{ data: AcceptedInvitation }>("/invitations/register", input);
      const { error } = await authClient.signIn.email({ email, password: input.password });
      throwIfFailed(error);
    },
    onSuccess: () => toast.success("Account created. Welcome aboard"),
  });
};

export const useAcceptInvitation = () => {
  return useMutation({
    mutationFn: (token: string) =>
      axiosInstance.post<{ data: AcceptedInvitation }>("/invitations/accept", { token }).then((r) => r.data.data),
    onSuccess: () => toast.success("Invitation accepted"),
  });
};

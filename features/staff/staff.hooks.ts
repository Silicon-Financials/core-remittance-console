import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import { inviteState } from "./staff.rules";
import type { InvitationsPage, InviteInput, StaffChange, StaffInvitation, StaffListParams, StaffPage } from "./staff.types";

export const useStaff = ({ page, limit, search, role }: StaffListParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["staff", tenantId, { page, limit, search, role }],
    queryFn: () =>
      axiosInstance
        // axios leaves out undefined params, and the API refuses an empty search.
        .get<StaffPage>(`/ops/tenants/${tenantId}/staff`, { params: { page, limit, search: search || undefined, role: role ?? undefined } })
        .then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's staff.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** Open invitations only. An expired one is still PENDING to the API, so it is listed too. */
export const useInvitations = ({ page, limit, search, role }: StaffListParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["invitations", tenantId, { page, limit, search, role }],
    queryFn: () =>
      axiosInstance
        .get<InvitationsPage>(`/ops/tenants/${tenantId}/invitations`, {
          params: { status: "PENDING", page, limit, search: search || undefined, role: role ?? undefined },
        })
        .then((r) => r.data),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

const CHANGE_DONE: Record<StaffChange["kind"], string> = {
  ROLE: "Role changed",
  BRANCH: "Branch changed",
  REMOVE: "Removed from the bureau",
};

/** A role change, a branch change or a removal; each needs the audit reason. */
export const useStaffChange = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    // Nothing reads the response: the lists are refetched on success.
    mutationFn: async ({ change, reason }: { change: StaffChange; reason: string }): Promise<void> => {
      const memberUrl = `/ops/tenants/${tenantId}/staff/${change.member.id}`;
      if (change.kind === "ROLE") await axiosInstance.patch(memberUrl, { role: change.role, reason });
      if (change.kind === "BRANCH") await axiosInstance.patch(`${memberUrl}/branch`, { branchId: change.branchId, reason });
      if (change.kind === "REMOVE") await axiosInstance.delete(memberUrl, { data: { reason } });
    },
    onSuccess: (_result, { change }) => {
      toast.success(CHANGE_DONE[change.kind]);
      void queryClient.invalidateQueries({ queryKey: ["staff", tenantId] });
      // Each branch's staff count moves with a role, branch or membership change.
      void queryClient.invalidateQueries({ queryKey: ["branches", tenantId] });
      // The change may be to the signed-in admin: a new role or no membership changes what they can open.
      void queryClient.invalidateQueries({ queryKey: ["console-access"] });
    },
  });
};

// The API's answer says what happened to the email, which is not always "sent".
const announceInvitation = (invitation: StaffInvitation) => {
  const state = inviteState(invitation, Date.now());
  if (state === "WAITING") toast.success(`Invitation sent to ${invitation.email}`);
  if (state === "SENDING") toast(`Still sending the email to ${invitation.email}`);
  if (state === "NOT_SENT") toast.error(`${invitation.email} is invited, but the email was not sent. Resend it from the Invited tab.`);
  if (state === "EXPIRED") toast.error(`The invitation to ${invitation.email} has expired. Resend it for a fresh link.`);
};

export const useInviteStaff = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ email, role, idempotencyKey }: InviteInput) =>
      axiosInstance
        .post<{ data: StaffInvitation }>(`/ops/tenants/${tenantId}/invitations`, { email, role }, { headers: { "Idempotency-Key": idempotencyKey } })
        .then((r) => r.data.data),
    onSuccess: (invitation) => {
      announceInvitation(invitation);
      void queryClient.invalidateQueries({ queryKey: ["invitations", tenantId] });
    },
  });
};

export const useResendInvitation = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    // A resend is a deliberate new send, so every one carries a fresh key.
    mutationFn: (invitationId: string) =>
      axiosInstance
        .post<{ data: StaffInvitation }>(`/ops/tenants/${tenantId}/invitations/${invitationId}/resend`, undefined, {
          headers: { "Idempotency-Key": crypto.randomUUID() },
        })
        .then((r) => r.data.data),
    onSuccess: (invitation) => {
      announceInvitation(invitation);
      void queryClient.invalidateQueries({ queryKey: ["invitations", tenantId] });
    },
  });
};

export const useCancelInvitation = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (invitationId: string) => axiosInstance.post(`/ops/tenants/${tenantId}/invitations/${invitationId}/revoke`),
    onSuccess: () => {
      toast.success("Invitation cancelled");
      void queryClient.invalidateQueries({ queryKey: ["invitations", tenantId] });
    },
  });
};

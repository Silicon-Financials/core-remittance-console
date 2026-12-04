"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StaffIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { Pager } from "@/components/pager";
import { CANCEL_INVITE } from "@/features/staff/staff.actions";
import { useCancelInvitation, useInvitations, useResendInvitation } from "@/features/staff/staff.hooks";
import type { StaffInvitation, StaffListParams } from "@/features/staff/staff.types";
import { InviteTable } from "./invite-table";

interface InvitedPanelProps {
  params: StaffListParams;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function InvitedPanel({ params, onPageChange, onLimitChange }: InvitedPanelProps) {
  const [toCancel, setToCancel] = useState<StaffInvitation | null>(null);
  const invitations = useInvitations(params);
  const resend = useResendInvitation();
  const cancel = useCancelInvitation();

  // One send at a time: a second click while one is in flight would be a second email.
  const resendOnce = (invitation: StaffInvitation) => {
    if (!resend.isPending) resend.mutate(invitation.id);
  };

  const confirmCancel = () => {
    if (toCancel) cancel.mutate(toCancel.id);
    setToCancel(null);
  };

  return (
    <>
      <ListStatus isPending={invitations.isPending} isError={invitations.isError} what="your invitations" onRetry={() => invitations.refetch()} />
      {invitations.data && (
        <div className={invitations.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          {/* Sent, sending and expired are read against when the list was fetched. */}
          <InviteTable rows={invitations.data.data} now={invitations.dataUpdatedAt} onResend={resendOnce} onCancel={setToCancel} />
          <Pager page={params.page} limit={params.limit} total={invitations.data.pagination.total} onPageChange={onPageChange} onLimitChange={onLimitChange} />
        </div>
      )}
      {toCancel && <ConfirmDialog {...CANCEL_INVITE} icon={StaffIcon} summary={toCancel.email} onConfirm={confirmCancel} onClose={() => setToCancel(null)} />}
    </>
  );
}

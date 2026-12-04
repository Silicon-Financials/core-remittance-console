"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { StaffIcon } from "@/components/icons/settings-icons";
import { ListStatus } from "@/components/list-status";
import { Pager } from "@/components/pager";
import { useSession } from "@/features/auth/auth.hooks";
import { useBranchOptions } from "@/features/branch/branch.hooks";
import { describeChange } from "@/features/staff/staff.actions";
import { useStaff, useStaffChange } from "@/features/staff/staff.hooks";
import type { StaffChange, StaffListParams } from "@/features/staff/staff.types";
import { StaffTable } from "./staff-table";

interface MembersPanelProps {
  params: StaffListParams;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function MembersPanel({ params, onPageChange, onLimitChange }: MembersPanelProps) {
  const [change, setChange] = useState<StaffChange | null>(null);
  const { data: session } = useSession();
  const staff = useStaff(params);
  const branchOptions = useBranchOptions();
  const applyChange = useStaffChange();

  const branches = branchOptions.data?.pages.flatMap((page) => page.data) ?? [];
  const branchPicker = {
    branches,
    hasMore: branchOptions.hasNextPage,
    isLoadingMore: branchOptions.isFetchingNextPage,
    onLoadMore: () => branchOptions.fetchNextPage(),
  };
  const pending = change ? describeChange(change, branches) : null;

  // Every staff change carries a reason; the dialog only confirms once one is chosen.
  const confirm = (reason: string | null) => {
    if (change && reason) applyChange.mutate({ change, reason });
    setChange(null);
  };

  return (
    <>
      <ListStatus isPending={staff.isPending} isError={staff.isError} what="your staff" onRetry={() => staff.refetch()} />
      {staff.data && (
        // Dimmed while the next page or a new search replaces the rows still showing.
        <div className={staff.isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <StaffTable rows={staff.data.data} branchPicker={branchPicker} currentEmail={session?.user.email ?? ""} onChange={setChange} />
          <Pager page={params.page} limit={params.limit} total={staff.data.pagination.total} onPageChange={onPageChange} onLimitChange={onLimitChange} />
        </div>
      )}
      {pending && <ConfirmDialog {...pending.copy} icon={StaffIcon} summary={pending.summary} onConfirm={confirm} onClose={() => setChange(null)} />}
    </>
  );
}

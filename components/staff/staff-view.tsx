"use client";

import { useState } from "react";

import { SAMPLE_SESSION } from "@/components/app-shell/sample-session";
import type { TenantRole } from "@/components/app-shell/shell.types";
import { ConfirmDialog, type ConfirmCopy } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { StaffIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { SearchInput } from "@/components/search-input";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SAMPLE_BRANCHES } from "@/features/branch/branch.sample";
import { CHANGE_ROLE, CHANGE_ROLE_LEAVES_BRANCH, MOVE_BRANCH, REMOVE_MEMBER } from "@/features/staff/staff.actions";
import { ROLE_FILTER, ROLE_LABEL } from "@/features/staff/staff.labels";
import { SAMPLE_ACTIVITY, SAMPLE_STAFF } from "@/features/staff/staff.sample";
import type { StaffChange } from "@/features/staff/staff.types";
import { toast } from "@/lib/toast";
import { BranchCover } from "./branch-cover";
import { StaffTable } from "./staff-table";
import { WorkDone } from "./work-done";

export function StaffView() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<TenantRole | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [change, setChange] = useState<StaffChange | null>(null);

  const query = search.trim().toLowerCase();
  const matches = SAMPLE_STAFF.filter((member) => {
    if (role !== null && member.role !== role) return false;
    if (!query) return true;
    return member.user.name.toLowerCase().includes(query) || member.user.email.toLowerCase().includes(query);
  });
  const rows = matches.slice((page - 1) * limit, page * limit);

  const changeSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };
  const changeRoleFilter = (next: TenantRole | null) => {
    setRole(next);
    setPage(1);
  };
  const changeLimit = (next: number) => {
    setLimit(next);
    setPage(1);
  };

  const finish = () => {
    toast("Sample data: nothing was sent");
    setChange(null);
  };

  // Each change asks for an audit reason; the copy and summary depend on what is changing.
  let copy: ConfirmCopy = REMOVE_MEMBER;
  let summary = "";
  if (change?.kind === "ROLE") {
    copy = change.member.branch && change.role !== "OPERATIONS" ? CHANGE_ROLE_LEAVES_BRANCH : CHANGE_ROLE;
    summary = `${change.member.user.name}: ${ROLE_LABEL[change.member.role]} → ${ROLE_LABEL[change.role]}`;
  }
  if (change?.kind === "BRANCH") {
    copy = MOVE_BRANCH;
    const target = SAMPLE_BRANCHES.find((branch) => branch.id === change.branchId);
    summary = `${change.member.user.name}: ${change.member.branch?.name ?? "No branch"} → ${target?.name ?? "No branch"}`;
  }
  if (change?.kind === "REMOVE") summary = `${change.member.user.name} · ${change.member.user.email}`;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Staff" description="Everyone with access to this bureau, what they do, and where they pay out cash." />
      <div className="grid gap-4 lg:grid-cols-2">
        <BranchCover branches={SAMPLE_BRANCHES} staff={SAMPLE_STAFF} />
        <WorkDone activity={SAMPLE_ACTIVITY} staff={SAMPLE_STAFF} />
      </div>
      <div className="flex flex-col gap-2">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
          <SearchInput label="Name or email" value={search} onChange={changeSearch} />
          <Separator orientation="vertical" className="h-5 self-center!" />
          <FilterChips label="Filter by role" value={role} options={ROLE_FILTER} onChange={changeRoleFilter} />
        </div>
        <Card className="gap-0 py-0">
          <StaffTable rows={rows} staff={SAMPLE_STAFF} branches={SAMPLE_BRANCHES} currentEmail={SAMPLE_SESSION.user.email} onChange={setChange} />
          <Pager page={page} limit={limit} total={matches.length} onPageChange={setPage} onLimitChange={changeLimit} />
        </Card>
      </div>
      {change && <ConfirmDialog {...copy} icon={StaffIcon} summary={summary} onConfirm={finish} onClose={() => setChange(null)} />}
    </div>
  );
}

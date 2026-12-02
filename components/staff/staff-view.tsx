"use client";

import { useState } from "react";
import { UserPlusIcon } from "lucide-react";

import type { TenantRole } from "@/components/app-shell/shell.types";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { FilterChips } from "@/components/filter-chips";
import { StaffIcon } from "@/components/icons/settings-icons";
import { PageHeader } from "@/components/page-header";
import { Pager } from "@/components/pager";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/features/auth/auth.hooks";
import { SAMPLE_BRANCHES } from "@/features/branch/branch.sample";
import { CANCEL_INVITE, describeChange } from "@/features/staff/staff.actions";
import { ROLE_FILTER } from "@/features/staff/staff.labels";
import { SAMPLE_ACTIVITY, SAMPLE_INVITATIONS, SAMPLE_STAFF, SAMPLE_STAFF_NOW } from "@/features/staff/staff.sample";
import type { StaffChange, StaffInvitation } from "@/features/staff/staff.types";
import { toast } from "@/lib/toast";
import { BranchCover } from "./branch-cover";
import { InviteDialog } from "./invite-dialog";
import { InviteTable } from "./invite-table";
import { StaffTable } from "./staff-table";
import { WorkDone } from "./work-done";

export function StaffView() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<TenantRole | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [change, setChange] = useState<StaffChange | null>(null);
  const [isInviting, setInviting] = useState(false);
  const [toCancel, setToCancel] = useState<StaffInvitation | null>(null);

  // One search and role filter serve both tabs: people and invitations both have an email and a role.
  const query = search.trim().toLowerCase();
  const matchesFilters = (email: string, name: string, itemRole: TenantRole) => {
    if (role !== null && itemRole !== role) return false;
    if (!query) return true;
    return name.toLowerCase().includes(query) || email.toLowerCase().includes(query);
  };
  const { data: session } = useSession();
  const members = SAMPLE_STAFF.filter((member) => matchesFilters(member.user.email, member.user.name, member.role));
  const invitations = SAMPLE_INVITATIONS.filter((invitation) => matchesFilters(invitation.email, "", invitation.role));
  const rows = members.slice((page - 1) * limit, page * limit);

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

  const sampleOnly = () => {
    toast("Sample data: nothing was sent");
    setChange(null);
    setInviting(false);
    setToCancel(null);
  };

  const pending = change ? describeChange(change, SAMPLE_BRANCHES) : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Staff" description="Everyone with access to this bureau, what they do, and where they pay out cash." />
        <Button onClick={() => setInviting(true)}><UserPlusIcon />Invite someone</Button>
      </div>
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
          <Tabs defaultValue="members" className="gap-0">
            <TabsList variant="line" className="h-12! w-full justify-start border-b px-4">
              <TabsTrigger value="members" className="flex-none px-2">Members <span className="text-muted-foreground tabular-nums">{SAMPLE_STAFF.length}</span></TabsTrigger>
              <TabsTrigger value="invited" className="flex-none px-2 text-primary after:bg-primary hover:text-primary-hover dark:text-primary dark:hover:text-primary-hover">
                Invited <span className="rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground tabular-nums">{SAMPLE_INVITATIONS.length}</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="members">
              <StaffTable rows={rows} staff={SAMPLE_STAFF} branches={SAMPLE_BRANCHES} currentEmail={session?.user.email ?? ""} onChange={setChange} />
              <Pager page={page} limit={limit} total={members.length} onPageChange={setPage} onLimitChange={changeLimit} />
            </TabsContent>
            <TabsContent value="invited">
              <InviteTable rows={invitations} now={SAMPLE_STAFF_NOW} onResend={sampleOnly} onCancel={setToCancel} />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      {pending && <ConfirmDialog {...pending.copy} icon={StaffIcon} summary={pending.summary} onConfirm={sampleOnly} onClose={() => setChange(null)} />}
      {toCancel && <ConfirmDialog {...CANCEL_INVITE} icon={StaffIcon} summary={toCancel.email} onConfirm={sampleOnly} onClose={() => setToCancel(null)} />}
      {isInviting && <InviteDialog staff={SAMPLE_STAFF} invitations={SAMPLE_INVITATIONS} onSend={sampleOnly} onClose={() => setInviting(false)} />}
    </div>
  );
}

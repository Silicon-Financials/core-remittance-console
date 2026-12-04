"use client";

import { useState } from "react";
import { UserPlusIcon } from "lucide-react";

import type { TenantRole } from "@/components/app-shell/shell.types";
import { FilterChips } from "@/components/filter-chips";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInvitations, useInviteStaff, useStaff } from "@/features/staff/staff.hooks";
import { ROLE_FILTER } from "@/features/staff/staff.labels";
import type { InviteInput } from "@/features/staff/staff.types";
import { useDebounce } from "@/hooks/use-debounce";
import { InviteDialog } from "./invite-dialog";
import { InvitedPanel } from "./invited-panel";
import { MembersPanel } from "./members-panel";

const SEARCH_DELAY_MS = 300;

export function StaffView() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<TenantRole | null>(null);
  const [membersPage, setMembersPage] = useState(1);
  const [invitedPage, setInvitedPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [isInviteOpen, setInviteOpen] = useState(false);
  const inviteStaff = useInviteStaff();

  // One search and role filter serve both tabs: people and invitations both have an email and a role.
  const settledSearch = useDebounce(search.trim(), SEARCH_DELAY_MS);
  const membersParams = { page: membersPage, limit, search: settledSearch, role };
  const invitedParams = { page: invitedPage, limit, search: settledSearch, role };
  // The panels run these same queries; here they only feed the tab counts.
  const membersTotal = useStaff(membersParams).data?.pagination.total;
  const invitedTotal = useInvitations(invitedParams).data?.pagination.total;

  // Any change to what is listed starts both tabs again from their first page.
  const toFirstPages = () => {
    setMembersPage(1);
    setInvitedPage(1);
  };
  const changeSearch = (next: string) => {
    setSearch(next);
    toFirstPages();
  };
  const changeRoleFilter = (next: TenantRole | null) => {
    setRole(next);
    toFirstPages();
  };
  const changeLimit = (next: number) => {
    setLimit(next);
    toFirstPages();
  };

  // The dialog stays open on a failure, so the same email and role can be retried under the same key.
  const sendInvite = (input: InviteInput) => inviteStaff.mutate(input, { onSuccess: () => setInviteOpen(false) });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Staff" description="Everyone with access to this bureau, what they do, and where they pay out cash." />
        <Button onClick={() => setInviteOpen(true)}><UserPlusIcon />Invite someone</Button>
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
              <TabsTrigger value="members" className="flex-none px-2">Members <span className="text-muted-foreground tabular-nums">{membersTotal}</span></TabsTrigger>
              <TabsTrigger value="invited" className="flex-none px-2 text-primary after:bg-primary hover:text-primary-hover dark:text-primary dark:hover:text-primary-hover">
                Invited <span className="rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground tabular-nums">{invitedTotal}</span>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="members">
              <MembersPanel params={membersParams} onPageChange={setMembersPage} onLimitChange={changeLimit} />
            </TabsContent>
            <TabsContent value="invited">
              <InvitedPanel params={invitedParams} onPageChange={setInvitedPage} onLimitChange={changeLimit} />
            </TabsContent>
          </Tabs>
        </Card>
      </div>
      {isInviteOpen && <InviteDialog isSending={inviteStaff.isPending} onSend={sendInvite} onClose={() => setInviteOpen(false)} />}
    </div>
  );
}

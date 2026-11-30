"use client";

import { useState } from "react";
import { MoreHorizontalIcon } from "lucide-react";

import { PanelEmpty } from "@/components/panel-empty";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BRANCH_STATUS } from "@/features/branch/branch.labels";
import type { Branch, BranchStatus } from "@/features/branch/branch.types";
import { formatDay } from "@/lib/date";

type StatusTab = "ALL" | BranchStatus;

interface BranchTableProps {
  branches: Branch[];
  canEdit: boolean;
  onRename: (branch: Branch) => void;
  onToggle: (branch: Branch) => void;
}

export function BranchTable({ branches, canEdit, onRename, onToggle }: BranchTableProps) {
  const [tab, setTab] = useState<StatusTab>("ALL");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const countOf = (status: BranchStatus) => branches.filter((branch) => branch.status === status).length;

  const shown = branches.filter((branch) => {
    if (tab !== "ALL" && branch.status !== tab) return false;
    if (!query) return true;
    return branch.name.toLowerCase().includes(query) || branch.code.toLowerCase().includes(query);
  });

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4">
        <Tabs value={tab} onValueChange={(next) => setTab(next as StatusTab)} className="gap-0">
          <TabsList variant="line" className="h-12! justify-start">
            <TabsTrigger value="ALL" className="flex-none px-2">All <span className="text-muted-foreground tabular-nums">{branches.length}</span></TabsTrigger>
            <TabsTrigger value="ENABLED" className="flex-none px-2">Active <span className="text-muted-foreground tabular-nums">{countOf("ENABLED")}</span></TabsTrigger>
            <TabsTrigger value="DISABLED" className="flex-none px-2">Paused <span className="text-muted-foreground tabular-nums">{countOf("DISABLED")}</span></TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchInput label="Search branches" value={search} onChange={setSearch} className="mb-2 w-full sm:mb-0 sm:w-60" />
      </div>
      {shown.length === 0 && <PanelEmpty title="No branches match" detail="Try another name or code, or switch the tab." />}
      {shown.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="ps-5">Branch</TableHead>
              <TableHead className="hidden sm:table-cell">Staff</TableHead>
              <TableHead className="hidden md:table-cell">Pickups this week</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Added</TableHead>
              {canEdit && <TableHead className="w-12"><span className="sr-only">Actions</span></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((branch) => {
              const status = BRANCH_STATUS[branch.status];
              return (
                <TableRow key={branch.id} className="h-14">
                  <TableCell className="ps-5">
                    <span className="flex items-center gap-3">
                      <span className="w-11 shrink-0 rounded-md bg-muted py-1 text-center font-mono text-[11px] font-medium">{branch.code}</span>
                      <span className="truncate font-medium">{branch.name}</span>
                    </span>
                  </TableCell>
                  <TableCell className="hidden tabular-nums text-muted-foreground sm:table-cell">{branch.staffCount === 0 ? "No staff yet" : `${branch.staffCount} staff`}</TableCell>
                  <TableCell className="hidden tabular-nums md:table-cell">{branch.pickupsThisWeek}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5 text-[13px]"><span className={`size-1.5 rounded-full ${status.dot}`} />{status.label}</span>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">{formatDay(branch.createdAt)}</TableCell>
                  {canEdit && (
                    <TableCell className="pe-3 text-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${branch.name}`} className="text-muted-foreground" />}>
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => onRename(branch)}>Rename</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onToggle(branch)}>{branch.status === "ENABLED" ? "Pause branch" : "Turn on"}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}

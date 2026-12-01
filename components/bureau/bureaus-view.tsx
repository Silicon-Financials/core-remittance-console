"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import { FilterChips } from "@/components/filter-chips";
import { PageHeader } from "@/components/page-header";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BUREAU_STANDING } from "@/features/bureau/bureau.labels";
import { bureauStanding, type BureauStanding } from "@/features/bureau/bureau.rules";
import { SAMPLE_BUREAUS } from "@/features/bureau/bureau.sample";
import { toast } from "@/lib/toast";
import { BureauTable } from "./bureau-table";
import { NewBureauDialog } from "./new-bureau-dialog";

export function BureausView() {
  const [search, setSearch] = useState("");
  const [standing, setStanding] = useState<BureauStanding | null>(null);
  const [isAdding, setAdding] = useState(false);

  const query = search.trim().toLowerCase();
  const rows = SAMPLE_BUREAUS.filter((bureau) => {
    if (standing !== null && bureauStanding(bureau) !== standing) return false;
    if (!query) return true;
    return bureau.name.toLowerCase().includes(query) || bureau.slug.includes(query);
  });

  const add = () => {
    toast("Sample data: nothing was sent");
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title="Bureaus" description="Every bureau on the platform: where it stands, and whether it can take real transfers." />
        <Button onClick={() => setAdding(true)}><PlusIcon />Add bureau</Button>
      </div>
      <div className="flex flex-col gap-2">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
          <SearchInput label="Name or short name" value={search} onChange={setSearch} />
          <Separator orientation="vertical" className="h-5 self-center!" />
          <FilterChips label="Filter by where it stands" value={standing} options={BUREAU_STANDING} onChange={setStanding} />
        </div>
        <Card className="gap-0 py-0"><BureauTable rows={rows} /></Card>
      </div>
      {isAdding && <NewBureauDialog bureaus={SAMPLE_BUREAUS} onSave={add} onClose={() => setAdding(false)} />}
    </div>
  );
}

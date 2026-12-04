import { UserRoundIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { BranchWithPickups } from "@/features/branch/branch.types";
import { branchCover } from "@/features/staff/staff.rules";
import type { StaffMember } from "@/features/staff/staff.types";

interface BranchCoverProps {
  branches: BranchWithPickups[];
  staff: StaffMember[];
}

/** One figure per person at each open branch, beside how many pickups each of them handled. */
export function BranchCover({ branches, staff }: BranchCoverProps) {
  const rows = branchCover(branches, staff);

  return (
    <Card className="gap-0 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Cover at each branch</h2>
        <p className="text-xs text-muted-foreground">This week</p>
      </div>
      <p className="mt-1 text-[13px] text-muted-foreground">Cash pickups each person handled</p>

      <ul className="mt-4 flex flex-col divide-y">
        {rows.map(({ branch, people, perPerson, isStretched }) => (
          <li key={branch.id} className="grid grid-cols-[minmax(0,1fr)_auto_6.5rem] items-center gap-3 py-2.5">
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[13px] font-medium">{branch.name}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">{branch.pickupsThisWeek} pickups</span>
            </span>
            <span className="flex gap-0.5" aria-label={`${people} staff`}>
              {Array.from({ length: people }, (_, index) => (
                <UserRoundIcon key={index} className={`size-4 ${isStretched ? "text-warning-foreground" : "text-chart-1"}`} />
              ))}
              {people === 0 && <UserRoundIcon className="size-4 text-muted-foreground/40" />}
            </span>
            <span className="text-end leading-tight">
              {perPerson !== null && <span className="block text-sm font-medium tabular-nums">{perPerson} each</span>}
              {perPerson === null && <span className="block text-[13px] text-warning-foreground">No one assigned</span>}
              {isStretched && <span className="mt-0.5 block text-xs text-warning-foreground">Stretched</span>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

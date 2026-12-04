import { Card } from "@/components/ui/card";
import { BRANCH_COLORS } from "@/features/branch/branch.labels";
import { waffleSquares } from "@/features/branch/branch.rules";
import type { BranchWithPickups } from "@/features/branch/branch.types";

/** A 10×10 grid where each square is one percent of this week's cash pickups, coloured by branch. */
export function PickupWaffle({ branches }: { branches: BranchWithPickups[] }) {
  const busy = branches.filter((branch) => branch.pickupsThisWeek > 0);
  const total = busy.reduce((sum, branch) => sum + branch.pickupsThisWeek, 0);
  const squares = waffleSquares(busy.map((branch) => branch.pickupsThisWeek));
  const cells = busy.flatMap((branch, index) => Array.from({ length: squares[index] }, () => BRANCH_COLORS[index % BRANCH_COLORS.length]));

  return (
    <Card className="gap-0 px-5 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Where customers collect</h2>
        <p className="text-xs text-muted-foreground">This week</p>
      </div>
      <p className="mt-1 text-2xl font-medium tabular-nums">{total.toLocaleString("en-GB")} <span className="text-sm font-normal text-muted-foreground">cash pickups</span></p>

      {total === 0 && <p className="mt-6 text-[13px] text-muted-foreground">No cash has been collected at a branch this week.</p>}
      {total > 0 && (
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div role="img" aria-label="Share of pickups by branch" className="grid w-40 shrink-0 grid-cols-10 gap-[3px]">
            {cells.map((color, index) => <span key={index} className={`aspect-square rounded-[3px] ${color}`} />)}
          </div>
          <ul className="flex min-w-0 flex-1 flex-col gap-2">
            {busy.map((branch, index) => (
              <li key={branch.id} className="flex items-center gap-2.5 text-[13px]">
                <span className={`size-2.5 shrink-0 rounded-[3px] ${BRANCH_COLORS[index % BRANCH_COLORS.length]}`} />
                <span className="min-w-0 flex-1 truncate">{branch.name}</span>
                <span className="tabular-nums text-muted-foreground">{branch.pickupsThisWeek}</span>
                <span className="w-9 text-end font-medium tabular-nums">{squares[index]}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

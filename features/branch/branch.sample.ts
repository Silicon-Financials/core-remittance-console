import type { Branch, PickupHourCell } from "./branch.types";

// Stand-in until the branches slice is wired; delete with it. Payouts are in The Gambia only.
type BranchSeed = Pick<Branch, "id" | "code" | "name" | "status" | "staffCount" | "pickupsThisWeek" | "createdAt">;
const toBranch = (seed: BranchSeed): Branch => ({ ...seed, country: "GM", updatedAt: seed.createdAt });

const SEEDS: BranchSeed[] = [
  { id: "branch-2", code: "SRK", name: "Serrekunda Market", status: "ENABLED", staffCount: 2, pickupsThisWeek: 142, createdAt: "2026-03-10T09:00:00.000Z" },
  { id: "branch-1", code: "BJL", name: "Banjul", status: "ENABLED", staffCount: 1, pickupsThisWeek: 96, createdAt: "2026-03-02T09:00:00.000Z" },
  { id: "branch-3", code: "BRK", name: "Brikama", status: "ENABLED", staffCount: 1, pickupsThisWeek: 61, createdAt: "2026-05-18T09:00:00.000Z" },
  { id: "branch-5", code: "BSE", name: "Basse Santa Su", status: "ENABLED", staffCount: 1, pickupsThisWeek: 23, createdAt: "2026-09-01T09:00:00.000Z" },
  { id: "branch-4", code: "FRF", name: "Farafenni", status: "DISABLED", staffCount: 0, pickupsThisWeek: 0, createdAt: "2026-11-24T09:00:00.000Z" },
];

export const SAMPLE_BRANCHES: Branch[] = SEEDS.map(toBranch);

export const OPENING_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

// Busier late morning and after work, busiest on Saturday; Sunday is half days.
const HOUR_WEIGHT = [2, 5, 9, 10, 7, 4, 4, 5, 7, 8, 5, 2];
const DAY_WEIGHT = [0.8, 0.7, 0.75, 0.8, 1.1, 1.5, 0.45];

export const SAMPLE_PICKUP_HOURS: PickupHourCell[] = DAY_WEIGHT.flatMap((dayWeight, day) =>
  OPENING_HOURS.map((hour, slot) => ({ day, hour, count: Math.round(HOUR_WEIGHT[slot] * dayWeight * 3) })),
);

export type BranchStatus = "ENABLED" | "DISABLED";

/** A branch as POST and PATCH return it. */
export interface Branch {
  id: string;
  code: string;
  name: string;
  country: string;
  status: BranchStatus;
  createdAt: string;
  updatedAt: string;
}

/** A branch in the list, with how many staff pay cash from it. */
export interface BranchRow extends Branch {
  staffCount: number;
}

/** GET /ops/tenants/:tenantId/branches */
export interface BranchesPage {
  data: BranchRow[];
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

export interface BranchesParams {
  page: number;
  limit: number;
}

/** The branches loaded so far for a picker, and how to reach the rest. */
export interface BranchPicker {
  branches: Branch[];
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

export interface CreateBranchInput {
  code: string;
  name: string;
  country: string;
}

export interface UpdateBranchInput {
  name?: string;
  status?: BranchStatus;
}

// Not served yet: pickup reporting. Read only by the hidden charts and the Staff page's sample.
export interface BranchWithPickups extends Branch {
  pickupsThisWeek: number;
}

/** Pickups in one hour of one weekday, across every branch. */
export interface PickupHourCell {
  /** 0 is Monday. */
  day: number;
  hour: number;
  count: number;
}

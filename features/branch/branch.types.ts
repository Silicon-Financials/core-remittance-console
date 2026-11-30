export type BranchStatus = "ENABLED" | "DISABLED";

export interface Branch {
  id: string;
  code: string;
  name: string;
  country: string;
  status: BranchStatus;
  createdAt: string;
  updatedAt: string;
  // Sample-only until the list serves them; see the wiring notes.
  staffCount: number;
  pickupsThisWeek: number;
}

/** Pickups in one hour of one weekday, across every branch. */
export interface PickupHourCell {
  /** 0 is Monday. */
  day: number;
  hour: number;
  count: number;
}

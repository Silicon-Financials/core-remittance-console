import type { KybStatus } from "@/features/kyb/kyb.types";

export type BureauStatus = "ACTIVE" | "SUSPENDED";

/** A bureau as the platform list returns it, plus its verification status (not served yet; see wiring notes). */
export interface Bureau {
  id: string;
  name: string;
  /** Lowercase key used in URLs and app configuration; fixed once created. */
  slug: string;
  status: BureauStatus;
  /** Off until Gomindz switches it on; needs approved verification first. */
  liveEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  kybStatus: KybStatus;
}

/** A customer-facing app of the bureau; its key is sent as X-App-Key, never as proof of anything. */
export interface BureauApp {
  id: string;
  appKey: string;
  name: string;
  status: "ENABLED" | "DISABLED";
  createdAt: string;
}

/** A platform action that needs a reason before it is sent. */
export type BureauAction = "SUSPEND" | "REACTIVATE" | "GO_LIVE" | "STOP_LIVE";

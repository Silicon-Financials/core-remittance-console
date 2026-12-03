import type { TenantRole } from "@/components/app-shell/shell.types";

export interface WorkspaceBranch {
  id: string;
  code: string;
  name: string;
}

/** One bureau the signed-in user belongs to. Suspended bureaus are never listed. */
export interface BureauMembership {
  tenantId: string;
  tenantName: string;
  role: TenantRole;
  /** The branch this member pays cash from; null when none is assigned. */
  branch: WorkspaceBranch | null;
}

/** GET /console/access: one page of memberships; platform access repeats on every page. */
export interface ConsoleAccessPage {
  data: { isPlatformAdmin: boolean; memberships: BureauMembership[] };
  pagination: { page: number; limit: number; total: number; totalPages: number; hasNextPage: boolean };
}

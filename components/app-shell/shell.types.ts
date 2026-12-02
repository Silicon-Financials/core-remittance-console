export type TenantRole = "ADMIN" | "COMPLIANCE" | "OPERATIONS" | "FINANCE";
export type Workspace = "bureau" | "platform";

export interface WorkspaceSession {
  bureau: { name: string; role: TenantRole; kybStatus: string; kybCompleted: number };
  branch: { id: string; code: string; name: string };
  isPlatformAdmin: boolean;
}

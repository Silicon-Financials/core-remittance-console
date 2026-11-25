export type TenantRole = "ADMIN" | "COMPLIANCE" | "OPERATIONS" | "FINANCE";
export type Workspace = "bureau" | "platform";

export interface WorkspaceSession {
  user: { id: string; name: string; email: string; initials: string };
  bureau: { name: string; role: TenantRole; kybStatus: string; kybCompleted: number };
  branch: { id: string; code: string; name: string };
  isPlatformAdmin: boolean;
}

import type { StaffMember } from "./staff.types";

// Mirrors refuseLastAdmin: without an admin nobody can manage the bureau's staff.
export const isOnlyAdmin = (member: StaffMember, staff: StaffMember[]) =>
  member.role === "ADMIN" && staff.filter((other) => other.role === "ADMIN").length <= 1;

import type { Branch } from "@/features/branch/branch.types";
import type { StaffActivity, StaffMember } from "./staff.types";

// Mirrors refuseLastAdmin: without an admin nobody can manage the bureau's staff.
export const isOnlyAdmin = (member: StaffMember, staff: StaffMember[]) =>
  member.role === "ADMIN" && staff.filter((other) => other.role === "ADMIN").length <= 1;

/** Branches carrying more than 30% above the average load per person are flagged as stretched. */
const STRETCHED_FACTOR = 1.3;

/** Cash pickups per Operations person at each open branch; null per person when no one is assigned. */
export const branchCover = (branches: Branch[], staff: StaffMember[]) => {
  const rows = branches
    .filter((branch) => branch.status === "ENABLED")
    .map((branch) => {
      const people = staff.filter((member) => member.branch?.id === branch.id).length;
      const perPerson = people === 0 ? null : Math.round(branch.pickupsThisWeek / people);
      return { branch, people, perPerson };
    });

  const staffed = rows.filter((row) => row.perPerson !== null);
  const totalPickups = staffed.reduce((sum, row) => sum + row.branch.pickupsThisWeek, 0);
  const totalPeople = staffed.reduce((sum, row) => sum + row.people, 0);
  const average = totalPeople === 0 ? 0 : totalPickups / totalPeople;

  return rows.map((row) => ({ ...row, isStretched: row.perPerson !== null && row.perPerson > average * STRETCHED_FACTOR }));
};

export const activityTotal = (activity: StaffActivity) => Object.values(activity.counts).reduce((sum, count) => sum + count, 0);

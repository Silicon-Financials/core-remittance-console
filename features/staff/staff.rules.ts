import type { BranchWithPickups } from "@/features/branch/branch.types";
import type { InviteState, StaffActivity, StaffInvitation, StaffMember } from "./staff.types";

const DAY_MS = 86_400_000;

/** Order matters: an expired link is expired even if its email never went out. */
export const inviteState = (invitation: StaffInvitation, now: number): InviteState => {
  if (Date.parse(invitation.expiresAt) <= now) return "EXPIRED";
  if (invitation.deliveryLeaseUntil && Date.parse(invitation.deliveryLeaseUntil) > now) return "SENDING";
  if (invitation.sentAt === null) return "NOT_SENT";
  return "WAITING";
};

/** Whole days until the link stops working, at least 1 while it still works. */
export const daysLeft = (invitation: StaffInvitation, now: number) => Math.max(1, Math.ceil((Date.parse(invitation.expiresAt) - now) / DAY_MS));

/** Only the format: whether the email is already a member or invited is the API's answer (409). */
export const inviteProblem = (email: string): string | null => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter an email address, e.g. name@example.com.";
  return null;
};

/** Branches carrying more than 30% above the average load per person are flagged as stretched. */
const STRETCHED_FACTOR = 1.3;

/** Cash pickups per Operations person at each open branch; null per person when no one is assigned. */
export const branchCover = (branches: BranchWithPickups[], staff: StaffMember[]) => {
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

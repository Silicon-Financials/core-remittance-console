import type { BranchWithPickups } from "@/features/branch/branch.types";
import type { StaffActivity, StaffInvitation, StaffMember } from "./staff.types";

export const SAMPLE_STAFF_NOW = Date.UTC(2026, 11, 1, 12);
const DAY = 86_400_000;
const at = (offsetMs: number) => new Date(SAMPLE_STAFF_NOW + offsetMs).toISOString();

// One of each state: waiting, email failed, expired, and still sending.
export const SAMPLE_INVITATIONS: StaffInvitation[] = [
  { id: "inv-1", email: "sainey@example.com", role: "OPERATIONS", status: "PENDING", createdAt: at(-2 * DAY), sentAt: at(-2 * DAY), deliveryLeaseUntil: null, expiresAt: at(5 * DAY) },
  { id: "inv-2", email: "aji@example.com", role: "COMPLIANCE", status: "PENDING", createdAt: at(-1 * DAY), sentAt: null, deliveryLeaseUntil: null, expiresAt: at(6 * DAY) },
  { id: "inv-3", email: "omar@example.com", role: "FINANCE", status: "PENDING", createdAt: at(-9 * DAY), sentAt: at(-9 * DAY), deliveryLeaseUntil: null, expiresAt: at(-2 * DAY) },
  { id: "inv-4", email: "kumba@example.com", role: "OPERATIONS", status: "PENDING", createdAt: at(-60_000), sentAt: null, deliveryLeaseUntil: at(60_000), expiresAt: at(7 * DAY) },
];

// Stand-in until the staff slice is wired; delete with it.
const SERREKUNDA = { id: "branch-2", code: "SRK", name: "Serrekunda Market" };
const BANJUL = { id: "branch-1", code: "BJL", name: "Banjul" };
const BRIKAMA = { id: "branch-3", code: "BRK", name: "Brikama" };
const BASSE = { id: "branch-5", code: "BSE", name: "Basse Santa Su" };

const sampleBranch = (branch: NonNullable<StaffMember["branch"]>, pickupsThisWeek: number): BranchWithPickups => ({
  ...branch,
  country: "GM",
  status: "ENABLED",
  pickupsThisWeek,
  createdAt: at(-90 * DAY),
  updatedAt: at(-90 * DAY),
});

export const SAMPLE_BRANCHES: BranchWithPickups[] = [
  sampleBranch(SERREKUNDA, 142),
  sampleBranch(BANJUL, 96),
  sampleBranch(BRIKAMA, 61),
  sampleBranch(BASSE, 23),
];

interface MemberSeed {
  id: string;
  role: StaffMember["role"];
  name: string;
  branch?: StaffMember["branch"];
}

// Emails follow the first name, so the sample stays short to read.
const member = ({ id, role, name, branch = null }: MemberSeed): StaffMember => ({
  id,
  role,
  branch,
  createdAt: "2026-03-02T09:00:00.000Z",
  user: { name, email: `${name.split(" ")[0].toLowerCase()}@example.com` },
});

export const SAMPLE_STAFF: StaffMember[] = [
  member({ id: "m-1", role: "ADMIN", name: "Awa Ceesay" }),
  member({ id: "m-2", role: "ADMIN", name: "Lamin Jallow" }),
  member({ id: "m-3", role: "OPERATIONS", name: "Fatou Bah", branch: SERREKUNDA }),
  member({ id: "m-4", role: "OPERATIONS", name: "Ousman Sowe", branch: SERREKUNDA }),
  member({ id: "m-5", role: "OPERATIONS", name: "Isatou Njie", branch: BANJUL }),
  member({ id: "m-6", role: "OPERATIONS", name: "Modou Touray", branch: BRIKAMA }),
  member({ id: "m-7", role: "OPERATIONS", name: "Binta Darboe", branch: BASSE }),
  member({ id: "m-8", role: "OPERATIONS", name: "Ebrima Camara" }),
  member({ id: "m-9", role: "COMPLIANCE", name: "Mariama Sanneh" }),
  member({ id: "m-10", role: "FINANCE", name: "Kebba Faal" }),
  member({ id: "m-11", role: "FINANCE", name: "Haddy Jobe" }),
];

// Counts follow each role: Operations pay cash, Compliance checks customers, Finance records payments.
export const SAMPLE_ACTIVITY: StaffActivity[] = [
  { memberId: "m-5", counts: { CASH_PAID: 96, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-3", counts: { CASH_PAID: 78, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-6", counts: { CASH_PAID: 61, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-9", counts: { CASH_PAID: 0, CUSTOMERS_CHECKED: 54, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-4", counts: { CASH_PAID: 64, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-10", counts: { CASH_PAID: 0, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 31, SETTINGS_CHANGED: 2 } },
  { memberId: "m-7", counts: { CASH_PAID: 23, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 0, SETTINGS_CHANGED: 0 } },
  { memberId: "m-1", counts: { CASH_PAID: 0, CUSTOMERS_CHECKED: 6, MONEY_RECORDED: 0, SETTINGS_CHANGED: 14 } },
  { memberId: "m-11", counts: { CASH_PAID: 0, CUSTOMERS_CHECKED: 0, MONEY_RECORDED: 12, SETTINGS_CHANGED: 0 } },
];

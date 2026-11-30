import type { StaffMember } from "./staff.types";

// Stand-in until the staff slice is wired; delete with it. Branches match the branches sample.
const SERREKUNDA = { id: "branch-2", code: "SRK", name: "Serrekunda Market" };
const BANJUL = { id: "branch-1", code: "BJL", name: "Banjul" };
const BRIKAMA = { id: "branch-3", code: "BRK", name: "Brikama" };
const BASSE = { id: "branch-5", code: "BSE", name: "Basse Santa Su" };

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

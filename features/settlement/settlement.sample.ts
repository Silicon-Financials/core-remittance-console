import type { DueDay, PartnerRef, SettlementObligation, SettlementPayment, SettlementPosition, SettlementSide, SkippedObligation } from "./settlement.types";

// Stand-in until the settlement slice is wired; delete with it.
export const SAMPLE_SETTLEMENT_NOW = Date.UTC(2026, 10, 27);
const DAY = 86_400_000;
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const NORTHBRIDGE: PartnerRef = { id: "conn-northbridge", label: "Northbridge Pay" };
const EUROLINK: PartnerRef = { id: "conn-eurolink", label: "EuroLink Collect" };
const TRUST: PartnerRef = { id: "conn-trust", label: "Trust Bank" };

const POSITION_SEEDS: { connection: PartnerRef; side: SettlementSide; currency: string; cycleDays: number; outstanding: number; overdue: number; week: number; unallocated: number }[] = [
  { connection: NORTHBRIDGE, side: "RECEIVABLE", currency: "GBP", cycleDays: 2, outstanding: 18_420, overdue: 2_150, week: 12_900, unallocated: 0 },
  { connection: EUROLINK, side: "RECEIVABLE", currency: "EUR", cycleDays: 3, outstanding: 9_870, overdue: 0, week: 6_400, unallocated: 340 },
  { connection: TRUST, side: "PAYABLE", currency: "GMD", cycleDays: 1, outstanding: 1_284_000, overdue: 418_000, week: 866_000, unallocated: 0 },
];

const minor = (amount: number) => String(Math.round(amount * 100));

export const SAMPLE_POSITIONS: SettlementPosition[] = POSITION_SEEDS.map((seed) => ({
  connection: seed.connection,
  side: seed.side,
  currency: seed.currency,
  cycleDays: seed.cycleDays,
  outstandingMinor: minor(seed.outstanding),
  overdueMinor: minor(seed.overdue),
  dueThisWeekMinor: minor(seed.week),
  unallocatedMinor: minor(seed.unallocated),
}));

const referenceFor = (index: number) => {
  let reference = "";
  for (let place = 0; place < 12; place += 1) reference += ALPHABET[(index * 17 + place * 7 + place * place * 3 + index * index) % 32];
  return reference;
};

export const SAMPLE_OBLIGATIONS: SettlementObligation[] = Array.from({ length: 36 }, (_, index) => {
  const seed = POSITION_SEEDS[index % POSITION_SEEDS.length];
  const amount = seed.currency === "GMD" ? 18_000 + ((index * 7_919) % 90_000) : 80 + ((index * 131) % 900);
  const dueOffset = (index % 12) - 3;
  // Older items are more likely settled; a few are part-paid.
  let outstanding = amount;
  if (dueOffset < -1 && index % 2 === 0) outstanding = 0;
  if (index % 7 === 3) outstanding = Math.round(amount * 0.4);
  return {
    id: `obligation-${index}`,
    connection: seed.connection,
    transfer: { id: `transfer-${index}`, reference: referenceFor(index) },
    side: seed.side,
    currency: seed.currency,
    amountMinor: minor(amount),
    outstandingMinor: minor(outstanding),
    dueOn: new Date(SAMPLE_SETTLEMENT_NOW + dueOffset * DAY).toISOString(),
    createdAt: new Date(SAMPLE_SETTLEMENT_NOW + (dueOffset - seed.cycleDays) * DAY).toISOString(),
  };
});

// Three £101 items, the oldest Northbridge owes: £150 clears one, part-pays the next and never reaches the third.
const STATEMENT_REFERENCES = ["NB7Q2K4MX9RD", "NB3H8T5VW1PC", "NB6F0J2ZE4KA"];
const NORTHBRIDGE_STATEMENT: SettlementObligation[] = [6, 5, 4].map((daysOverdue, place) => ({
  id: `obligation-nb-${place + 1}`,
  connection: NORTHBRIDGE,
  transfer: { id: `transfer-nb-${place + 1}`, reference: STATEMENT_REFERENCES[place] },
  side: "RECEIVABLE",
  currency: "GBP",
  amountMinor: minor(101),
  outstandingMinor: minor(101),
  dueOn: new Date(SAMPLE_SETTLEMENT_NOW - daysOverdue * DAY).toISOString(),
  createdAt: new Date(SAMPLE_SETTLEMENT_NOW - (daysOverdue + 2) * DAY).toISOString(),
}));
SAMPLE_OBLIGATIONS.push(...NORTHBRIDGE_STATEMENT);

export const SAMPLE_PAYMENTS: SettlementPayment[] = [
  { id: "pay-1", connection: NORTHBRIDGE, side: "RECEIVABLE", currency: "GBP", amountMinor: minor(6_240), valueDate: "2026-11-26", reference: "NB-SET-20261126", settledCount: 14, unallocatedMinor: "0" },
  { id: "pay-2", connection: TRUST, side: "PAYABLE", currency: "GMD", amountMinor: minor(742_500), valueDate: "2026-11-26", reference: "TB-OUT-88213", settledCount: 21, unallocatedMinor: "0" },
  { id: "pay-3", connection: EUROLINK, side: "RECEIVABLE", currency: "EUR", amountMinor: minor(3_120), valueDate: "2026-11-25", reference: "EL-0459-NOV", settledCount: 8, unallocatedMinor: minor(340) },
  { id: "pay-4", connection: NORTHBRIDGE, side: "RECEIVABLE", currency: "GBP", amountMinor: minor(5_910), valueDate: "2026-11-24", reference: "NB-SET-20261124", settledCount: 12, unallocatedMinor: "0" },
  { id: "pay-5", connection: TRUST, side: "PAYABLE", currency: "GMD", amountMinor: minor(615_000), valueDate: "2026-11-24", reference: "TB-OUT-88177", settledCount: 17, unallocatedMinor: "0" },
];

export const SAMPLE_SKIPPED: SkippedObligation[] = [
  { id: "skip-1", transferReference: "Q3FV7KZBQ3FV", connection: EUROLINK, occurredAt: "2026-11-18T09:12:00.000Z" },
  { id: "skip-2", transferReference: "R7P5M3J1GZEX", connection: EUROLINK, occurredAt: "2026-11-18T08:40:00.000Z" },
];

/** Outstanding items due each day, from a week ago to two weeks ahead. */
export const SAMPLE_DUE_DAYS: DueDay[] = Array.from({ length: 21 }, (_, index) => ({
  date: new Date(SAMPLE_SETTLEMENT_NOW + (index - 7) * DAY).toISOString(),
  count: [0, 1, 0, 2, 3, 1, 4, 6, 9, 7, 5, 8, 6, 3, 2, 4, 3, 1, 2, 1, 0][index],
}));

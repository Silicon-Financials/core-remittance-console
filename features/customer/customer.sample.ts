import type { PayoutMethod, TransferStatus } from "@/features/transfer/transfer.types";
import { KYC_STATUS } from "./customer.labels";
import type { CustomerBeneficiary, CustomerRow, CustomerSummary, CustomerTransfer, KycStatus } from "./customer.types";

// Stand-in until the customer slice is wired; delete with it.
export const SAMPLE_CUSTOMER_NOW = Date.UTC(2026, 10, 25, 15);
const DAY = 86_400_000;
const FIRST = ["Fatou", "Lamin", "Isatou", "Ebrima", "Mariama", "Ousman", "Binta", "Sulayman", "Awa", "Modou", "Haddy", "Alieu"];
const LAST = ["Jallow", "Touray", "Sowe", "Camara", "Bah", "Njie", "Darboe", "Faal", "Ceesay", "Jobe", "Sanneh"];
const KYC: KycStatus[] = ["APPROVED", "APPROVED", "PENDING_REVIEW", "APPROVED", "NOT_STARTED", "APPROVED", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "APPROVED"];
const NATIONALITY = ["GM", "GM", "GB", "GM", "SE", "US", "GM", "DE", "SN", "ES", "GM", "GB"];
const STATUSES: TransferStatus[] = ["PAID", "PAID", "SUBMITTED", "PAID", "PAYOUT_HELD"];
const METHODS: PayoutMethod[] = ["MOBILE_WALLET", "BANK_ACCOUNT", "CASH_PICKUP"];
const PROVIDER: Record<PayoutMethod, string | null> = { MOBILE_WALLET: "Wave", BANK_ACCOUNT: "Trust Bank", CASH_PICKUP: null };

const isoDaysAgo = (days: number) => new Date(SAMPLE_CUSTOMER_NOW - days * DAY).toISOString();

export const SAMPLE_CUSTOMERS: CustomerRow[] = Array.from({ length: 48 }, (_, index) => {
  const first = FIRST[index % FIRST.length];
  const last = LAST[(index * 5) % LAST.length];
  const kycStatus = KYC[index % KYC.length];
  const transferCount = kycStatus === "APPROVED" ? (index * 7) % 23 : 0;
  return {
    id: `customer-${index}`,
    legalName: `${first} ${last}`,
    email: `${first}.${last}${index}@example.com`.toLowerCase(),
    phone: `+220 7${String(100_000 + index * 3_917).slice(-6)}`,
    nationality: NATIONALITY[index % NATIONALITY.length],
    dateOfBirth: `19${70 + (index % 30)}-0${1 + (index % 9)}-1${index % 10}`,
    address: `${12 + index} Kairaba Avenue, Serekunda`,
    status: index % 17 === 5 ? "SUSPENDED" : "ACTIVE",
    kycStatus,
    createdAt: isoDaysAgo(index * 4 + (index % 3)),
    transferCount,
    lastTransferAt: transferCount > 0 ? isoDaysAgo(index % 40) : null,
    beneficiaryCount: kycStatus === "APPROVED" ? 1 + (index % 4) : index % 2,
  };
});

export const sampleCustomerTransfers = (customer: CustomerRow): CustomerTransfer[] => {
  const shown = Math.min(customer.transferCount, 5);
  return Array.from({ length: shown }, (_, index) => ({
    id: `${customer.id}-transfer-${index}`,
    reference: `${customer.id.slice(-2).toUpperCase().padStart(2, "0")}K2M9QX4T${10 + index}`,
    status: STATUSES[index % STATUSES.length],
    createdAt: isoDaysAgo(index * 6 + 1),
    receiveAmountMinor: String(450_000 + index * 137_500),
    receiveCurrency: "GMD",
    beneficiaryName: `${FIRST[(index + 3) % FIRST.length]} ${customer.legalName.split(" ")[1]}`,
  }));
};

export const sampleCustomerBeneficiaries = (customer: CustomerRow): CustomerBeneficiary[] =>
  Array.from({ length: customer.beneficiaryCount }, (_, index) => {
    const payoutMethod = METHODS[index % METHODS.length];
    return {
      id: `${customer.id}-beneficiary-${index}`,
      fullName: `${FIRST[(index + 5) % FIRST.length]} ${customer.legalName.split(" ")[1]}`,
      country: index === 2 ? "SN" : "GM",
      payoutMethod,
      provider: PROVIDER[payoutMethod],
      destinationLast4: payoutMethod === "CASH_PICKUP" ? null : String(4_000 + index * 731).slice(-4),
      isArchived: index === 3,
    };
  });

// The API will return these aggregated; counting rows here is for sample data only.
const countBy = <T extends string>(keys: readonly T[], read: (row: CustomerRow) => T) => {
  const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<T, number>;
  for (const row of SAMPLE_CUSTOMERS) counts[read(row)] += 1;
  return counts;
};

const byKyc = countBy(Object.keys(KYC_STATUS) as KycStatus[], (row) => row.kycStatus);
const nationalityCounts = countBy([...new Set(NATIONALITY)], (row) => row.nationality);

export const SAMPLE_CUSTOMER_SUMMARY: CustomerSummary = {
  total: 1_284,
  newThisMonth: 96,
  dailySignups: [2, 4, 3, 5, 2, 6, 4, 3, 7, 5, 4, 6, 3, 2, 5, 8, 6, 4, 3, 5, 7, 6, 4, 2, 3, 6, 5, 7, 4, 3],
  approvalRate: 78.4,
  activeSenders: 612,
  weeklySenders: [488, 502, 495, 521, 540, 533, 552, 571, 566, 589, 598, 612],
  byKyc,
  byNationality: Object.entries(nationalityCounts)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count),
};

import type { PartnerConnection } from "@/features/partner/partner.types";
import type { StaffInvitation } from "@/features/staff/staff.types";
import type { Bureau, BureauApp } from "./bureau.types";

// Stand-in until the platform bureaus slice is wired; delete with it.
export const SAMPLE_PLATFORM_NOW = Date.UTC(2026, 11, 1, 12);
const DAY = 86_400_000;
const at = (daysAgo: number) => new Date(SAMPLE_PLATFORM_NOW - daysAgo * DAY).toISOString();

type BureauSeed = Pick<Bureau, "id" | "name" | "slug" | "status" | "liveEnabled" | "kybStatus"> & { daysAgo: number };

const SEEDS: BureauSeed[] = [
  { id: "tenant-1", name: "Sample Bureau", slug: "sample-bureau", status: "ACTIVE", liveEnabled: false, kybStatus: "NOT_STARTED", daysAgo: 4 },
  { id: "tenant-2", name: "Kairaba Express", slug: "kairaba-express", status: "ACTIVE", liveEnabled: true, kybStatus: "APPROVED", daysAgo: 240 },
  { id: "tenant-3", name: "Banjul Forex", slug: "banjul-forex", status: "ACTIVE", liveEnabled: false, kybStatus: "PENDING_REVIEW", daysAgo: 21 },
  { id: "tenant-4", name: "Westfield Money", slug: "westfield-money", status: "ACTIVE", liveEnabled: false, kybStatus: "CHANGES_REQUESTED", daysAgo: 35 },
  { id: "tenant-5", name: "Gambia Link Remit", slug: "gambia-link", status: "SUSPENDED", liveEnabled: true, kybStatus: "APPROVED", daysAgo: 410 },
  { id: "tenant-6", name: "Senegambia Transfers", slug: "senegambia", status: "ACTIVE", liveEnabled: false, kybStatus: "APPROVED", daysAgo: 60 },
];

export const SAMPLE_BUREAUS: Bureau[] = SEEDS.map(({ daysAgo, ...seed }) => ({ ...seed, createdAt: at(daysAgo), updatedAt: at(Math.min(daysAgo, 3)) }));

export const SAMPLE_BUREAU_APPS: BureauApp[] = [
  { id: "app-1", appKey: "kairaba-mobile", name: "Kairaba Send (mobile app)", status: "ENABLED", createdAt: at(230) },
  { id: "app-2", appKey: "kairaba-web", name: "Kairaba website", status: "DISABLED", createdAt: at(200) },
];

export const SAMPLE_BUREAU_INVITATIONS: StaffInvitation[] = [
  { id: "inv-p1", email: "owner@kairaba.example", role: "ADMIN", status: "PENDING", createdAt: at(2), sentAt: at(2), deliveryLeaseUntil: null, expiresAt: at(-5) },
];

/** Providers the server has an adapter for. Not served by the API yet; see the wiring notes. */
export const SAMPLE_PROVIDERS: { key: string; name: string; does: string; needsWebhookSecret: boolean }[] = [
  { key: "modempay", name: "ModemPay", does: "Pays out to mobile wallets", needsWebhookSecret: true },
  { key: "trustbank", name: "Trust Bank", does: "Pays out to bank accounts", needsWebhookSecret: false },
  { key: "northbridge", name: "Northbridge Pay", does: "Collects bank transfers in the UK and US", needsWebhookSecret: true },
  { key: "eurolink", name: "EuroLink Collect", does: "Collects bank transfers in the EU", needsWebhookSecret: true },
  { key: "nordpay", name: "Nordpay", does: "Collects bank transfers in the Nordics", needsWebhookSecret: true },
];

const partnerBase = {
  managedBy: "PLATFORM" as const,
  status: "ACTIVE" as const,
  payoutPrefunded: false,
  needsCredentials: true,
  hasCredentials: true,
  needsWebhookSecret: true,
  hasWebhookSecret: true,
  createdAt: at(270),
  updatedAt: at(11),
};

/** The partner accounts Gomindz manages for the bureau on show. */
export const SAMPLE_BUREAU_PARTNERS: PartnerConnection[] = [
  { ...partnerBase, id: "conn-northbridge", providerKey: "northbridge", label: "Northbridge Pay", accountRef: "NB-118204", settlementCycleDays: 2 },
  { ...partnerBase, id: "conn-eurolink", providerKey: "eurolink", label: "EuroLink Collect", accountRef: "EL-55021", settlementCycleDays: 3 },
  { ...partnerBase, id: "conn-nordpay", providerKey: "nordpay", label: "Nordpay", accountRef: null, settlementCycleDays: null, hasCredentials: false, hasWebhookSecret: false, status: "DISABLED" },
];

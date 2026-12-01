import type { AuditEvent } from "./audit.types";

// Stand-in until the audit slice is wired; delete with it. Names match the staff sample.
const NOW = Date.UTC(2026, 11, 1, 12);
const MINUTE = 60_000;
// A mix of the devices bureau staff actually use, so the dialog shows more than one kind.
const USER_AGENTS = [
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.86 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.70",
  "Mozilla/5.0 (Linux; Android 14; SM-A155F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.107 Mobile Safari/537.36",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
];

type EventSeed = Pick<AuditEvent, "action" | "resourceType" | "actorType" | "actorName"> &
  Partial<Pick<AuditEvent, "changes" | "reason" | "tenantName">> & { minutesAgo: number };

const toEvent = (seed: EventSeed, sequence: number): AuditEvent => {
  const isRequest = seed.actorType !== "SYSTEM";
  return {
    id: `audit-${String(sequence).padStart(3, "0")}`,
    occurredAt: new Date(NOW - seed.minutesAgo * MINUTE).toISOString(),
    actorType: seed.actorType,
    actorUserId: seed.actorName ? `user-${seed.actorName.split(" ")[0].toLowerCase()}` : null,
    actorName: seed.actorName,
    tenantName: seed.tenantName ?? null,
    action: seed.action,
    resourceType: seed.resourceType,
    resourceId: `${seed.resourceType}-${1000 + sequence}`,
    changes: seed.changes ?? null,
    reason: seed.reason ?? null,
    requestId: isRequest ? `req_${(sequence * 7919).toString(36)}` : null,
    ipAddress: isRequest ? `102.164.${sequence}.${(sequence * 13) % 255}` : null,
    userAgent: isRequest ? USER_AGENTS[sequence % USER_AGENTS.length] : null,
  };
};

const SEEDS: EventSeed[] = [
  { minutesAgo: 6, action: "transfer.paid_at_branch", resourceType: "transfer", actorType: "STAFF", actorName: "Isatou Njie" },
  { minutesAgo: 14, action: "cash_pickup.claimed", resourceType: "cash_pickup", actorType: "STAFF", actorName: "Isatou Njie" },
  { minutesAgo: 22, action: "transfer.paid", resourceType: "transfer", actorType: "SYSTEM", actorName: null },
  {
    minutesAgo: 41, action: "membership.role_changed", resourceType: "membership", actorType: "STAFF", actorName: "Awa Ceesay",
    changes: { before: { role: "OPERATIONS", branchId: "Serrekunda Market" }, after: { role: "FINANCE", branchId: null } },
    reason: "Changed duties",
  },
  { minutesAgo: 58, action: "transfer.payout_held", resourceType: "transfer", actorType: "SYSTEM", actorName: null, changes: { before: { status: "SUBMITTED" }, after: { status: "PAYOUT_HELD" } } },
  {
    minutesAgo: 75, action: "pricing.published", resourceType: "pricing_version", actorType: "STAFF", actorName: "Kebba Faal",
    changes: { before: null, after: { customerRate: "91.1", fixedFeeMinor: "199", feeBps: 50, validFrom: "3 Dec 2026, 08:00" } },
  },
  { minutesAgo: 96, action: "customer.enrolled", resourceType: "customer", actorType: "STAFF", actorName: "Fatou Bah" },
  { minutesAgo: 120, action: "document.viewed", resourceType: "kyc_document", actorType: "STAFF", actorName: "Mariama Sanneh", reason: "Checking passport for review" },
  { minutesAgo: 140, action: "kyc.submitted", resourceType: "customer", actorType: "CUSTOMER", actorName: null },
  {
    minutesAgo: 190, action: "currency_limit.updated", resourceType: "currency_limit", actorType: "STAFF", actorName: "Awa Ceesay",
    changes: { before: { max24hMinor: "200000" }, after: { max24hMinor: "300000" } },
  },
  { minutesAgo: 230, action: "invitation.created", resourceType: "invitation", actorType: "STAFF", actorName: "Lamin Jallow", changes: { before: null, after: { email: "kumba@example.com", role: "OPERATIONS" } } },
  { minutesAgo: 300, action: "corridor_route.disabled", resourceType: "corridor_route", actorType: "STAFF", actorName: "Awa Ceesay", changes: { before: { enabled: true }, after: { enabled: false } } },
  { minutesAgo: 380, action: "reconciliation.result_applied", resourceType: "reconciliation_case", actorType: "STAFF", actorName: "Haddy Jobe", reason: "Partner statement confirms the payout failed" },
  { minutesAgo: 460, action: "partner_connection.secrets_set", resourceType: "partner_connection", actorType: "STAFF", actorName: "Awa Ceesay", changes: { before: null, after: { credentialsSet: true, webhookSecretSet: false } } },
  { minutesAgo: 600, action: "transfer.cancelled", resourceType: "transfer", actorType: "STAFF", actorName: "Ousman Sowe", reason: "Customer asked to cancel before paying" },
  { minutesAgo: 820, action: "settlement.mock_payment_recorded", resourceType: "settlement_payment", actorType: "STAFF", actorName: "Kebba Faal", reason: "Northbridge statement 28 Nov" },
  { minutesAgo: 1100, action: "branch.updated", resourceType: "branch", actorType: "STAFF", actorName: "Lamin Jallow", changes: { before: { status: "DISABLED" }, after: { status: "ENABLED" } } },
  { minutesAgo: 1440, action: "kyb.document_uploaded", resourceType: "tenant_document", actorType: "STAFF", actorName: "Awa Ceesay" },
  { minutesAgo: 1900, action: "membership.removed", resourceType: "membership", actorType: "STAFF", actorName: "Lamin Jallow", reason: "Left the bureau" },
  { minutesAgo: 2600, action: "tenant.live_enabled", resourceType: "tenant", actorType: "PLATFORM_ADMIN", actorName: null, reason: "Verification approved" },
  { minutesAgo: 3100, action: "liquidity_account.buffer_changed", resourceType: "liquidity_account", actorType: "STAFF", actorName: "Haddy Jobe", changes: { before: { bufferMinor: "5000000" }, after: { bufferMinor: "7500000" } } },
  { minutesAgo: 3900, action: "invitation.accepted", resourceType: "invitation", actorType: "STAFF", actorName: "Ebrima Camara" },
];

export const SAMPLE_AUDIT_EVENTS: AuditEvent[] = SEEDS.map((seed, index) => toEvent(seed, index + 1));

// The platform feed: Gomindz actions on any bureau, plus platform-wide records (no bureau).
const PLATFORM_SEEDS: EventSeed[] = [
  { minutesAgo: 18, action: "kyb.changes_requested", resourceType: "tenant_kyb", actorType: "PLATFORM_ADMIN", actorName: "Musa Bojang", tenantName: "Westfield Money", reason: "Document unclear" },
  { minutesAgo: 64, action: "document.viewed", resourceType: "tenant_document", actorType: "PLATFORM_ADMIN", actorName: "Musa Bojang", tenantName: "Banjul Forex" },
  { minutesAgo: 140, action: "tenant.live_enabled", resourceType: "tenant", actorType: "PLATFORM_ADMIN", actorName: "Ida Sowe", tenantName: "Kairaba Express", reason: "Verification approved", changes: { before: { liveEnabled: false }, after: { liveEnabled: true } } },
  { minutesAgo: 155, action: "kyb.approved", resourceType: "tenant_kyb", actorType: "PLATFORM_ADMIN", actorName: "Ida Sowe", tenantName: "Kairaba Express", changes: { before: { status: "PENDING_REVIEW" }, after: { status: "APPROVED" } } },
  { minutesAgo: 400, action: "partner_connection.secrets_set", resourceType: "partner_connection", actorType: "PLATFORM_ADMIN", actorName: "Ida Sowe", tenantName: "Kairaba Express", changes: { before: null, after: { credentialsSet: true, webhookSecretSet: true } } },
  { minutesAgo: 900, action: "tenant.suspended", resourceType: "tenant", actorType: "PLATFORM_ADMIN", actorName: "Musa Bojang", tenantName: "Gambia Link Remit", reason: "Compliance concern", changes: { before: { status: "ACTIVE" }, after: { status: "SUSPENDED" } } },
  { minutesAgo: 1300, action: "application.status_changed", resourceType: "tenant_application", actorType: "PLATFORM_ADMIN", actorName: "Ida Sowe", tenantName: "Kairaba Express", reason: "App retired", changes: { before: { status: "ENABLED" }, after: { status: "DISABLED" } } },
  { minutesAgo: 2000, action: "tenant.created", resourceType: "tenant", actorType: "PLATFORM_ADMIN", actorName: "Ida Sowe", tenantName: "Sample Bureau", changes: { before: null, after: { name: "Sample Bureau", slug: "sample-bureau" } } },
  { minutesAgo: 4300, action: "platform_admin.revoked", resourceType: "platform_admin", actorType: "CLI", actorName: null, reason: "Left Gomindz" },
];

export const SAMPLE_PLATFORM_AUDIT_EVENTS: AuditEvent[] = PLATFORM_SEEDS.map((seed, index) => toEvent(seed, 100 + index));

import type { PartnerRef } from "@/features/settlement/settlement.types";
import type { CaseDetail, CaseKind, CaseResolution, LineStatus, OperationKind, OperationStatus, PartnerStatement, ReconciliationCase, StatementLine } from "./reconciliation.types";

// Stand-in until the reconciliation slice is wired; delete with it.
export const SAMPLE_RECON_NOW = Date.UTC(2026, 10, 27, 9, 0);
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

interface SamplePartner extends PartnerRef {
  kind: OperationKind;
  currency: string;
  refPrefix: string;
}

const NORTHBRIDGE: SamplePartner = { id: "conn-northbridge", label: "Northbridge Pay", kind: "COLLECTION", currency: "GBP", refPrefix: "NB" };
const EUROLINK: SamplePartner = { id: "conn-eurolink", label: "EuroLink Collect", kind: "COLLECTION", currency: "EUR", refPrefix: "EL" };
const MODEMPAY: SamplePartner = { id: "conn-modempay", label: "ModemPay", kind: "PAYOUT", currency: "GMD", refPrefix: "MP" };
const PARTNERS = [NORTHBRIDGE, EUROLINK, MODEMPAY];

// One statement per partner per day, for the last three complete days.
export const SAMPLE_STATEMENTS: PartnerStatement[] = [0, 1, 2].flatMap((daysBack) =>
  PARTNERS.map((partner, place) => {
    const periodEnd = Date.UTC(2026, 10, 27) - daysBack * DAY;
    return {
      id: `statement-${partner.refPrefix}-${daysBack}`,
      connection: { id: partner.id, label: partner.label },
      periodStart: new Date(periodEnd - DAY).toISOString(),
      periodEnd: new Date(periodEnd).toISOString(),
      checksum: `${(daysBack * 7 + place * 13 + 1).toString(16).padStart(2, "0")}c4e19a7f03b25d68e1f9a40c7b2d5e83f61a09c4d7b2e5f8a13c6d9e0b4f7a2`.slice(0, 64),
      importedAt: new Date(periodEnd + (2 + place) * HOUR).toISOString(),
      lineCount: [184, 96, 412][place] - daysBack * 11,
      openCaseCount: 0,
    };
  }),
);

interface CaseSeed {
  kind: CaseKind;
  partner: SamplePartner;
  hoursAgo: number;
  statementDaysBack: number;
  line: { status: LineStatus; amount: number } | null;
  operation: { status: OperationStatus; amount: number } | null;
  conflict?: string;
  resolved?: { resolution: CaseResolution; hoursAgo: number; reason: string; by: string };
}

const SEEDS: CaseSeed[] = [
  { kind: "STATUS_VARIANCE", partner: MODEMPAY, hoursAgo: 6, statementDaysBack: 0, line: { status: "SUCCEEDED", amount: 12_500 }, operation: { status: "SUBMITTED", amount: 12_500 } },
  { kind: "STATUS_VARIANCE", partner: MODEMPAY, hoursAgo: 6, statementDaysBack: 0, line: { status: "FAILED", amount: 4_200 }, operation: { status: "UNKNOWN", amount: 4_200 } },
  { kind: "AMOUNT_VARIANCE", partner: NORTHBRIDGE, hoursAgo: 7, statementDaysBack: 0, line: { status: "SUCCEEDED", amount: 248.5 }, operation: { status: "SUCCEEDED", amount: 250 } },
  { kind: "MISSING_PLATFORM", partner: NORTHBRIDGE, hoursAgo: 7, statementDaysBack: 0, line: { status: "SUCCEEDED", amount: 75 }, operation: null, conflict: "No operation on this connection has the line's requestKey" },
  { kind: "STATUS_VARIANCE", partner: NORTHBRIDGE, hoursAgo: 7, statementDaysBack: 0, line: { status: "PENDING", amount: 410 }, operation: { status: "SUCCEEDED", amount: 410 } },
  { kind: "MISSING_PARTNER", partner: EUROLINK, hoursAgo: 8, statementDaysBack: 0, line: null, operation: { status: "SUCCEEDED", amount: 320 } },
  { kind: "DUPLICATE", partner: MODEMPAY, hoursAgo: 30, statementDaysBack: 1, line: { status: "SUCCEEDED", amount: 9_000 }, operation: { status: "SUCCEEDED", amount: 9_000 } },
  { kind: "STATUS_VARIANCE", partner: EUROLINK, hoursAgo: 31, statementDaysBack: 1, line: { status: "FAILED", amount: 180 }, operation: { status: "SUCCEEDED", amount: 180 } },
  { kind: "AMOUNT_VARIANCE", partner: MODEMPAY, hoursAgo: 30, statementDaysBack: 1, line: { status: "SUCCEEDED", amount: 15_400 }, operation: { status: "SUCCEEDED", amount: 15_000 } },
  { kind: "MISSING_PARTNER", partner: MODEMPAY, hoursAgo: 54, statementDaysBack: 2, line: null, operation: { status: "SUCCEEDED", amount: 8_750 } },
  { kind: "MISSING_PLATFORM", partner: MODEMPAY, hoursAgo: 54, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 2_000 }, operation: null, conflict: "The line carries no reference" },
  { kind: "STATUS_VARIANCE", partner: MODEMPAY, hoursAgo: 55, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 31_000 }, operation: { status: "SUBMITTED", amount: 31_000 } },
  { kind: "STATUS_VARIANCE", partner: MODEMPAY, hoursAgo: 78, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 6_000 }, operation: { status: "SUBMITTED", amount: 6_000 }, resolved: { resolution: "PARTNER_RESULT_APPLIED", hoursAgo: 70, reason: "Statement is final for this period", by: "Fatou Ceesay" } },
  { kind: "MISSING_PARTNER", partner: NORTHBRIDGE, hoursAgo: 100, statementDaysBack: 2, line: null, operation: { status: "SUCCEEDED", amount: 120 }, resolved: { resolution: "DISMISSED_FALSE_POSITIVE", hoursAgo: 76, reason: "Reported in the next period", by: "Lamin Jallow" } },
  { kind: "DUPLICATE", partner: EUROLINK, hoursAgo: 120, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 95 }, operation: { status: "SUCCEEDED", amount: 95 }, resolved: { resolution: "DISMISSED_FALSE_POSITIVE", hoursAgo: 98, reason: "Partner confirmed a statement error", by: "Fatou Ceesay" } },
  { kind: "STATUS_VARIANCE", partner: NORTHBRIDGE, hoursAgo: 150, statementDaysBack: 2, line: { status: "FAILED", amount: 60 }, operation: { status: "UNKNOWN", amount: 60 }, resolved: { resolution: "PARTNER_RESULT_APPLIED", hoursAgo: 140, reason: "Confirmed with partner support", by: "Lamin Jallow" } },
  { kind: "STATUS_VARIANCE", partner: MODEMPAY, hoursAgo: 190, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 22_000 }, operation: { status: "UNKNOWN", amount: 22_000 }, resolved: { resolution: "PARTNER_RESULT_APPLIED", hoursAgo: 160, reason: "Statement is final for this period", by: "Fatou Ceesay" } },
  { kind: "AMOUNT_VARIANCE", partner: EUROLINK, hoursAgo: 260, statementDaysBack: 2, line: { status: "SUCCEEDED", amount: 99 }, operation: { status: "SUCCEEDED", amount: 90 }, resolved: { resolution: "DISMISSED_FALSE_POSITIVE", hoursAgo: 230, reason: "Partner confirmed a statement error", by: "Lamin Jallow" } },
];

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
// A small LCG, so every seed gives a distinct, stable code.
const codeFor = (seed: number, length: number) => {
  let value = seed * 7919 + 1;
  let code = "";
  for (let place = 0; place < length; place += 1) {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    code += ALPHABET[value >>> 27];
  }
  return code;
};
const minor = (amount: number) => String(Math.round(amount * 100));

export const SAMPLE_CASES: ReconciliationCase[] = SEEDS.map((seed, index) => {
  const { partner, line, operation } = seed;
  const requestKey = `rk_${codeFor(index + 3, 10).toLowerCase()}`;
  const externalRef = `${partner.refPrefix}-${48_210 + index * 37}`;
  const detail: CaseDetail = { reason: seed.conflict ?? null };
  if (line) {
    detail.lineKind = partner.kind;
    const hasNoReference = seed.conflict === "The line carries no reference";
    detail.lineRequestKey = hasNoReference ? null : requestKey;
    detail.lineExternalRef = hasNoReference ? null : externalRef;
    detail.lineAmountMinor = minor(line.amount);
    detail.lineCurrency = partner.currency;
    detail.lineStatus = line.status;
  }
  if (operation) {
    detail.operationRequestKey = requestKey;
    detail.operationExternalRef = operation.status === "UNKNOWN" ? null : externalRef;
    detail.operationAmountMinor = minor(operation.amount);
    detail.operationCurrency = partner.currency;
    detail.operationStatus = operation.status;
  }
  if (seed.kind === "MISSING_PARTNER") detail.reason = "Succeeded in the period but absent from the partner's statement";

  let statementLine: ReconciliationCase["statementLine"] = null;
  if (line) statementLine = { lineNumber: 3 + index * 2, status: line.status, amountMinor: minor(line.amount), currency: partner.currency };
  let matched: ReconciliationCase["operation"] = null;
  if (operation) matched = { id: `op-${index}`, kind: partner.kind, status: operation.status, transfer: { id: `transfer-r${index}`, reference: codeFor(index + 40, 12) } };

  return {
    id: `case-${index}`,
    kind: seed.kind,
    detail,
    createdAt: new Date(SAMPLE_RECON_NOW - seed.hoursAgo * HOUR).toISOString(),
    statementId: `statement-${partner.refPrefix}-${seed.statementDaysBack}`,
    connection: { id: partner.id, label: partner.label },
    statementLine,
    operation: matched,
    resolution: seed.resolved?.resolution ?? null,
    resolutionReason: seed.resolved?.reason ?? null,
    resolvedAt: seed.resolved ? new Date(SAMPLE_RECON_NOW - seed.resolved.hoursAgo * HOUR).toISOString() : null,
    resolvedBy: seed.resolved?.by ?? null,
  };
});

for (const statement of SAMPLE_STATEMENTS) {
  statement.openCaseCount = SAMPLE_CASES.filter((item) => item.statementId === statement.id && item.resolvedAt === null).length;
}

/** One page of a statement's lines: its cases' lines in place, the rest matched cleanly. */
export const sampleStatementLines = (statement: PartnerStatement, page: number, limit: number): StatementLine[] => {
  const skip = (page - 1) * limit;
  const partner = PARTNERS.find((candidate) => candidate.id === statement.connection.id) ?? MODEMPAY;
  const lineCases = SAMPLE_CASES.filter((item) => item.statementId === statement.id && item.statementLine !== null);
  return Array.from({ length: Math.max(0, Math.min(limit, statement.lineCount - skip)) }, (_, index) => {
    const lineNumber = skip + index + 1;
    const fromCase = lineCases.find((item) => item.statementLine?.lineNumber === lineNumber);
    if (fromCase && fromCase.statementLine) {
      // An unmatched or second line points at no operation.
      let matchedOperationId = fromCase.operation?.id ?? null;
      if (fromCase.kind === "MISSING_PLATFORM" || fromCase.kind === "DUPLICATE") matchedOperationId = null;
      return {
        lineNumber,
        kind: partner.kind,
        externalRef: fromCase.detail.lineExternalRef ?? null,
        requestKey: fromCase.detail.lineRequestKey ?? null,
        amountMinor: fromCase.statementLine.amountMinor,
        currency: partner.currency,
        status: fromCase.statementLine.status,
        occurredAt: new Date(Date.parse(statement.periodStart) + lineNumber * 20 * 60_000).toISOString(),
        matchedOperationId,
      };
    }
    const amount = partner.currency === "GMD" ? 1_500 + ((lineNumber * 3_917) % 40_000) : 20 + ((lineNumber * 47) % 600);
    return {
      lineNumber,
      kind: partner.kind,
      externalRef: `${partner.refPrefix}-${30_000 + lineNumber * 13}`,
      requestKey: `rk_${codeFor(lineNumber + 90, 10).toLowerCase()}`,
      amountMinor: minor(amount),
      currency: partner.currency,
      status: "SUCCEEDED",
      occurredAt: new Date(Date.parse(statement.periodStart) + lineNumber * 20 * 60_000).toISOString(),
      matchedOperationId: `op-line-${lineNumber}`,
    };
  });
};

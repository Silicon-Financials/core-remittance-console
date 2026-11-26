import type { DocumentType, KycFile, KycQueueItem, KycSummary, QueueStatus } from "./kyc.types";

// Stand-in until the KYC slice is wired; delete with it.
export const SAMPLE_KYC_NOW = Date.UTC(2026, 10, 25, 15);
const HOUR = 3_600_000;
const NAMES = ["Isatou Sanneh", "Pa Modou Jobe", "Haddy Ceesay", "Alieu Touray", "Kaddy Faal", "Momodou Darboe", "Ndey Bah", "Ebou Jallow", "Fatoumata Njie", "Omar Camara", "Mariama Sowe", "Lamin Jobe", "Awa Sanneh", "Bakary Jammeh"];
const STATUSES: QueueStatus[] = ["PENDING_REVIEW", "PENDING_REVIEW", "CHANGES_REQUESTED", "APPROVED", "PENDING_REVIEW", "REJECTED", "APPROVED"];
const ID_TYPES: DocumentType[] = ["NATIONAL_ID", "PASSPORT", "DRIVERS_LICENCE"];
const NATIONALITY = ["GM", "GM", "SN", "GM", "GB", "GM", "SE"];

const at = (hoursAgo: number) => new Date(SAMPLE_KYC_NOW - hoursAgo * HOUR).toISOString();

export const SAMPLE_KYC_QUEUE: KycQueueItem[] = Array.from({ length: 28 }, (_, index) => {
  const status = STATUSES[index % STATUSES.length];
  const waited = 38 - index * 1.3;
  return {
    customerId: `kyc-${index}`,
    legalName: NAMES[index % NAMES.length],
    status,
    submittedAt: at(waited),
    reviewedAt: status === "PENDING_REVIEW" ? null : at(waited - 3),
  };
});

export const sampleKycFile = (item: KycQueueItem): KycFile => {
  const index = Number(item.customerId.replace("kyc-", ""));
  // Every fifth file is missing its selfie, so the checklist shows a gap.
  const hasSelfie = index % 5 !== 3;
  const types: DocumentType[] = [ID_TYPES[index % ID_TYPES.length]];
  if (hasSelfie) types.push("SELFIE");
  if (index % 2 === 0) types.push("TIN_CERTIFICATE");

  return {
    customerId: item.customerId,
    legalName: item.legalName,
    email: `${item.legalName.toLowerCase().replace(/ /g, ".")}@example.com`,
    phone: `+220 7${String(200_000 + index * 4_211).slice(-6)}`,
    dateOfBirth: `19${75 + (index % 20)}-0${1 + (index % 9)}-2${index % 8}`,
    nationality: NATIONALITY[index % NATIONALITY.length],
    address: `${20 + index} Bertil Harding Highway, Kololi`,
    tinNumber: index % 2 === 0 ? null : `10${String(4_411_000 + index * 97)}`,
    status: item.status,
    submittedAt: item.submittedAt,
    customerMessage: item.status === "CHANGES_REQUESTED" ? "Please upload a clearer photo of your ID." : null,
    documents: types.map((type, place) => ({
      id: `${item.customerId}-doc-${place}`,
      type,
      contentType: type === "TIN_CERTIFICATE" ? "application/pdf" : "image/jpeg",
      sizeBytes: 420_000 + place * 310_000 + index * 9_000,
      submittedAt: item.submittedAt,
    })),
  };
};

export const SAMPLE_KYC_SUMMARY: KycSummary = {
  inQueue: SAMPLE_KYC_QUEUE.filter((item) => item.status === "PENDING_REVIEW").length,
  dailySubmissions: [6, 9, 7, 11, 8, 5, 4, 10, 12, 9, 8, 13, 11, 9],
  oldestWaitingHours: 38,
  medianReviewHours: 5.4,
  weeklyReviewHours: [9.1, 8.4, 8.8, 7.2, 6.9, 6.1, 5.8, 5.4],
  decidedThisWeek: { APPROVED: 41, CHANGES_REQUESTED: 9, REJECTED: 3 },
};

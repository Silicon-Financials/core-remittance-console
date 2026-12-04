import type { KybFile, KybQueueItem } from "./kyb.types";

// Stand-in until the KYB review slice is wired; delete with it. Bureaus match the platform bureaus sample.
export const SAMPLE_KYB_REVIEW_NOW = Date.UTC(2026, 11, 1, 12);
const HOUR = 3_600_000;
const at = (hoursAgo: number) => new Date(SAMPLE_KYB_REVIEW_NOW - hoursAgo * HOUR).toISOString();

export const SAMPLE_KYB_QUEUE: KybQueueItem[] = [
  { tenantId: "tenant-3", tenantName: "Banjul Forex", legalName: "Banjul Forex Bureau Ltd", status: "PENDING_REVIEW", submittedAt: at(52) },
  { tenantId: "tenant-7", tenantName: "Brikama Money", legalName: "Brikama Money Transfer Co.", status: "PENDING_REVIEW", submittedAt: at(9) },
  { tenantId: "tenant-4", tenantName: "Westfield Money", legalName: "Westfield Money Services", status: "CHANGES_REQUESTED", submittedAt: at(200) },
  { tenantId: "tenant-6", tenantName: "Senegambia Transfers", legalName: "Senegambia Transfers Ltd", status: "APPROVED", submittedAt: at(900) },
];

const submitted = (hoursAgo: number) => ({ submittedAt: at(hoursAgo) });
// Each file overrides these once it has been reviewed.
const UNREVIEWED = { reviewedAt: null, bureauMessage: null };

/** The full file behind each queue item: the details and documents the bureau sent. */
export const SAMPLE_KYB_FILES: Record<string, KybFile> = {
  "tenant-3": {
    ...UNREVIEWED,
    status: "PENDING_REVIEW",
    legalName: "Banjul Forex Bureau Ltd",
    registrationNumber: "C-2021-11873",
    licenceNumber: "CBG/BDC/0244",
    tinNumber: "100877231",
    registeredAddress: "22 Liberation Avenue, Banjul",
    ...submitted(52),
    documents: [
      { id: "kd-1", type: "BUSINESS_REGISTRATION", contentType: "application/pdf", sizeBytes: 1_480_000, createdAt: at(60), ...submitted(52) },
      { id: "kd-2", type: "OPERATING_LICENCE", contentType: "image/jpeg", sizeBytes: 2_310_000, createdAt: at(58), ...submitted(52) },
      { id: "kd-3", type: "TIN_CERTIFICATE", contentType: "application/pdf", sizeBytes: 640_000, createdAt: at(57), ...submitted(52) },
    ],
  },
  "tenant-7": {
    ...UNREVIEWED,
    status: "PENDING_REVIEW",
    legalName: "Brikama Money Transfer Co.",
    registrationNumber: "C-2024-02209",
    licenceNumber: "CBG/MTO/0031",
    tinNumber: null,
    registeredAddress: "Brikama Market Road, Brikama",
    ...submitted(9),
    documents: [
      { id: "kd-4", type: "BUSINESS_REGISTRATION", contentType: "application/pdf", sizeBytes: 980_000, createdAt: at(12), ...submitted(9) },
      { id: "kd-5", type: "OPERATING_LICENCE", contentType: "application/pdf", sizeBytes: 1_120_000, createdAt: at(11), ...submitted(9) },
      { id: "kd-6", type: "TIN_CERTIFICATE", contentType: "image/png", sizeBytes: 410_000, createdAt: at(10), ...submitted(9) },
    ],
  },
  "tenant-4": {
    ...UNREVIEWED,
    status: "CHANGES_REQUESTED",
    legalName: "Westfield Money Services",
    registrationNumber: "C-2020-07761",
    licenceNumber: "CBG/BDC/0187",
    tinNumber: "100554112",
    registeredAddress: "Westfield Junction, Serrekunda",
    bureauMessage: "The operating licence photo is cut off at the bottom, so the expiry date isn’t visible. Please upload a full copy.",
    reviewedAt: at(150),
    ...submitted(200),
    documents: [{ id: "kd-7", type: "BUSINESS_REGISTRATION", contentType: "application/pdf", sizeBytes: 1_020_000, createdAt: at(210), ...submitted(200) }],
  },
  "tenant-6": {
    ...UNREVIEWED,
    status: "APPROVED",
    legalName: "Senegambia Transfers Ltd",
    registrationNumber: "C-2019-00412",
    licenceNumber: "CBG/MTO/0012",
    tinNumber: "100112093",
    registeredAddress: "Senegambia Strip, Kololi",
    reviewedAt: at(880),
    ...submitted(900),
    documents: [
      { id: "kd-8", type: "BUSINESS_REGISTRATION", contentType: "application/pdf", sizeBytes: 1_300_000, createdAt: at(910), ...submitted(900) },
      { id: "kd-9", type: "OPERATING_LICENCE", contentType: "application/pdf", sizeBytes: 1_700_000, createdAt: at(905), ...submitted(900) },
    ],
  },
};

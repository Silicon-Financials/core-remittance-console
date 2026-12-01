import type { KybFile, KybStatus } from "./kyb.types";

// Stand-in until the verification slice is wired; delete with it. Four of seven met, matching the sidebar meter.
export const SAMPLE_KYB: KybFile = {
  status: "NOT_STARTED",
  legalName: "Sample Bureau Ltd",
  registrationNumber: "C-2019-04411",
  tinNumber: null,
  licenceNumber: null,
  registeredAddress: "14 Kairaba Avenue, Serrekunda, The Gambia",
  submittedAt: null,
  reviewedAt: null,
  bureauMessage: null,
  documents: [
    { id: "doc-1", type: "BUSINESS_REGISTRATION", contentType: "application/pdf", sizeBytes: 1_240_000, submittedAt: null, createdAt: "2026-11-28T10:12:00.000Z" },
  ],
};

/** Sample-only: what each review state looks like, so the screens can be checked before wiring. */
export const SAMPLE_KYB_STATES: Record<KybStatus, KybFile> = {
  NOT_STARTED: SAMPLE_KYB,
  PENDING_REVIEW: {
    ...SAMPLE_KYB,
    status: "PENDING_REVIEW",
    tinNumber: "100234567",
    licenceNumber: "CBG/BDC/0192",
    submittedAt: "2026-11-30T09:00:00.000Z",
    documents: [
      { ...SAMPLE_KYB.documents[0], submittedAt: "2026-11-30T09:00:00.000Z" },
      { id: "doc-2", type: "OPERATING_LICENCE", contentType: "image/jpeg", sizeBytes: 820_000, submittedAt: "2026-11-30T09:00:00.000Z", createdAt: "2026-11-29T15:40:00.000Z" },
    ],
  },
  CHANGES_REQUESTED: {
    ...SAMPLE_KYB,
    status: "CHANGES_REQUESTED",
    tinNumber: "100234567",
    licenceNumber: "CBG/BDC/0192",
    submittedAt: "2026-11-30T09:00:00.000Z",
    reviewedAt: "2026-12-01T08:30:00.000Z",
    bureauMessage: "The operating licence photo is cut off at the bottom, so the expiry date isn’t visible. Please upload a full copy.",
    documents: [{ ...SAMPLE_KYB.documents[0], submittedAt: "2026-11-30T09:00:00.000Z" }],
  },
  APPROVED: {
    ...SAMPLE_KYB,
    status: "APPROVED",
    tinNumber: "100234567",
    licenceNumber: "CBG/BDC/0192",
    submittedAt: "2026-11-30T09:00:00.000Z",
    reviewedAt: "2026-12-01T08:30:00.000Z",
    documents: [
      { ...SAMPLE_KYB.documents[0], submittedAt: "2026-11-30T09:00:00.000Z" },
      { id: "doc-2", type: "OPERATING_LICENCE", contentType: "image/jpeg", sizeBytes: 820_000, submittedAt: "2026-11-30T09:00:00.000Z", createdAt: "2026-11-29T15:40:00.000Z" },
    ],
  },
  REJECTED: {
    ...SAMPLE_KYB,
    status: "REJECTED",
    tinNumber: "100234567",
    licenceNumber: "CBG/BDC/0192",
    submittedAt: "2026-11-30T09:00:00.000Z",
    reviewedAt: "2026-12-01T08:30:00.000Z",
    bureauMessage: "The operating licence on file has expired.",
    documents: [{ ...SAMPLE_KYB.documents[0], submittedAt: "2026-11-30T09:00:00.000Z" }],
  },
};

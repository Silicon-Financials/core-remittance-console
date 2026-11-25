import type { OperationStatus, TransferDetail, TransferEvent, TransferOperation, TransferRow, TransferStatus } from "./transfer.types";

// Stand-in until the transfer slice is wired; delete with it.
export const SAMPLE_NOW = Date.UTC(2026, 10, 25, 15);
const MINUTE = 60_000;
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const CUSTOMERS = ["Fatou Jallow", "Lamin Touray", "Isatou Sowe", "Ebrima Camara", "Mariama Bah", "Ousman Njie", "Binta Darboe", "Sulayman Faal"];
const BENEFICIARIES = ["Modou Jallow", "Awa Touray", "Kaddy Sowe", "Pa Camara", "Haddy Bah", "Alieu Njie", "Musa Darboe"];
const STATUSES: TransferStatus[] = ["PAID", "SUBMITTED", "PAYOUT_HELD", "FUNDED", "CREATED", "PAID", "FAILED", "PAID", "FUNDING", "PAID", "CANCELLED"];
const PATHS: Record<TransferStatus, TransferStatus[]> = {
  CREATED: ["CREATED"],
  FUNDING: ["CREATED", "FUNDING"],
  FUNDED: ["CREATED", "FUNDING", "FUNDED"],
  SUBMITTED: ["CREATED", "FUNDING", "FUNDED", "SUBMITTED"],
  PAID: ["CREATED", "FUNDING", "FUNDED", "SUBMITTED", "PAID"],
  PAYOUT_HELD: ["CREATED", "FUNDING", "FUNDED", "SUBMITTED", "PAYOUT_HELD"],
  FAILED: ["CREATED", "FUNDING", "FAILED"],
  CANCELLED: ["CREATED", "CANCELLED"],
};
const COLLECTION_STATUS: Partial<Record<TransferStatus, OperationStatus>> = { FAILED: "FAILED", FUNDING: "SUBMITTED" };
const PAYOUT_STATUS: Partial<Record<TransferStatus, OperationStatus>> = { PAYOUT_HELD: "FAILED", PAID: "SUCCEEDED" };
const CORRIDORS = [
  { send: "GBP", receive: "GMD", rate: "88.4500000000" },
  { send: "USD", receive: "GMD", rate: "70.1000000000" },
  { send: "EUR", receive: "GMD", rate: "76.2500000000" },
  { send: "GMD", receive: "XOF", rate: "8.6000000000" },
];

const sampleReference = (index: number): string => {
  let reference = "";
  for (let place = 0; place < 12; place += 1) {
    reference += ALPHABET[(index * 11 + place * 7 + index * place) % 32];
  }
  return reference;
};

export const SAMPLE_TRANSFER_ROWS: TransferRow[] = Array.from({ length: 64 }, (_, index) => {
  const corridor = CORRIDORS[index % CORRIDORS.length];
  const sendMinor = 8_000 + ((index * 7_919) % 92_000);
  const scale = corridor.receive === "XOF" ? 100 : 1;
  return {
    id: `sample-${index}`,
    reference: sampleReference(index),
    status: STATUSES[index % STATUSES.length],
    createdAt: new Date(SAMPLE_NOW - (index * 37 + index * index * 4) * MINUTE).toISOString(),
    sendCurrency: corridor.send,
    receiveCurrency: corridor.receive,
    sendAmountMinor: String(sendMinor),
    receiveAmountMinor: String(Math.round((sendMinor * Number(corridor.rate)) / scale)),
    beneficiaryName: BENEFICIARIES[index % BENEFICIARIES.length],
    customer: { id: `customer-${index % CUSTOMERS.length}`, legalName: CUSTOMERS[index % CUSTOMERS.length] },
  };
});

export const sampleTransferDetail = (row: TransferRow): TransferDetail => {
  const index = Number(row.id.replace("sample-", ""));
  const path = PATHS[row.status];
  const at = (step: number) => new Date(Date.parse(row.createdAt) + step * 9 * MINUTE).toISOString();
  const timeline: TransferEvent[] = path.map((toStatus, step) => ({ fromStatus: path[step - 1] ?? null, toStatus, occurredAt: at(step) }));

  const operations: TransferOperation[] = [];
  if (path.includes("FUNDING")) {
    operations.push({
      id: `${row.id}-collection`, kind: "COLLECTION", amountMinor: row.sendAmountMinor, currency: row.sendCurrency, createdAt: at(1),
      status: COLLECTION_STATUS[row.status] ?? "SUCCEEDED",
      externalRef: `COL-${1000 + index}`, failureReason: row.status === "FAILED" ? "The bank declined the collection" : null, settlement: null,
    });
  }
  if (path.includes("SUBMITTED")) {
    operations.push({
      id: `${row.id}-payout`, kind: "PAYOUT", amountMinor: row.receiveAmountMinor, currency: row.receiveCurrency, createdAt: at(3),
      status: PAYOUT_STATUS[row.status] ?? "SUBMITTED",
      externalRef: `PAY-${4000 + index}`, failureReason: row.status === "PAYOUT_HELD" ? "Beneficiary name does not match the wallet" : null,
      settlement: row.status === "PAID" ? { outstandingMinor: row.receiveAmountMinor, currency: row.receiveCurrency, dueOn: at(160) } : null,
    });
  }

  const feeMinor = 250 + (index % 4) * 75;
  return {
    id: row.id, reference: row.reference, status: row.status, createdAt: row.createdAt, customer: row.customer, timeline, operations,
    quote: {
      fundingMethod: index % 3 === 0 ? "MOBILE_WALLET" : "BANK_TRANSFER",
      payoutMethod: index % 2 === 0 ? "MOBILE_WALLET" : "BANK_ACCOUNT",
      sendCurrency: row.sendCurrency, receiveCurrency: row.receiveCurrency,
      sendAmountMinor: row.sendAmountMinor, feeMinor: String(feeMinor), totalPayableMinor: String(Number(row.sendAmountMinor) + feeMinor),
      receiveAmountMinor: row.receiveAmountMinor, customerRate: CORRIDORS[index % CORRIDORS.length].rate,
    },
    beneficiary: {
      fullName: row.beneficiaryName, country: row.receiveCurrency === "XOF" ? "SN" : "GM",
      provider: index % 2 === 0 ? "Wave" : "Trust Bank", destinationLast4: String(1000 + index * 137).slice(-4),
    },
  };
};

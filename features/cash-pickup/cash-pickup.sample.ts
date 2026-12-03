"use client";

import { useState } from "react";

import { useSession } from "@/features/auth/auth.hooks";
import { useBureau } from "@/features/workspace/workspace.hooks";
import type { PickupBranch, PickupIdType, PickupLookup, PickupOutcome, PickupRow, PickupStaff, PickupStatus } from "./cash-pickup.types";

// Stand-in until the cash pickup slice is wired; delete with it.
export const SAMPLE_PICKUP_NOW = Date.UTC(2026, 10, 25, 15);
const MINUTE = 60_000;
const STATUSES: PickupStatus[] = ["CLAIMED", "CONFIRMED", "CONFIRMED", "RELEASED", "CONFIRMED"];
const ID_TYPES: PickupIdType[] = ["NATIONAL_ID", "PASSPORT", "DRIVING_LICENCE"];
const BENEFICIARIES = ["Modou Jallow", "Awa Touray", "Kaddy Sowe", "Pa Camara", "Haddy Bah", "Alieu Njie", "Musa Darboe"];

export const SAMPLE_BRANCHES: PickupBranch[] = [
  { id: "branch-1", code: "BJL", name: "Banjul" },
  { id: "branch-2", code: "SRK", name: "Serekunda" },
  { id: "branch-3", code: "BRK", name: "Brikama" },
];

const STAFF: PickupStaff[] = [{ id: "user-2", name: "Lamin Sanneh" }, { id: "user-3", name: "Ida Mendy" }, { id: "user-4", name: "Yankuba Drammeh" }];

const FUNDED_TRANSFERS = [
  { transferId: "funded-1", reference: "7K2M9QX4T1RB", beneficiaryName: "Awa Touray", amountMinor: "1845000", isReady: true },
  { transferId: "funded-2", reference: "3NV8HJ5W0CZE", beneficiaryName: "Kaddy Sowe", amountMinor: "620000", isReady: false },
];

export const SAMPLE_PICKUP_ROWS: PickupRow[] = Array.from({ length: 28 }, (_, index) => {
  const status = STATUSES[index % STATUSES.length];
  const claimedAt = SAMPLE_PICKUP_NOW - (index * 47 + 12) * MINUTE;
  const staff = STAFF[index % STAFF.length];
  const isResolved = status !== "CLAIMED";
  return {
    id: `pickup-${index}`,
    transferId: `paid-${index}`,
    status,
    idType: ID_TYPES[index % ID_TYPES.length],
    claimedBy: staff,
    claimedAt: new Date(claimedAt).toISOString(),
    resolvedBy: isResolved ? staff : null,
    resolvedAt: isResolved ? new Date(claimedAt + 6 * MINUTE).toISOString() : null,
    resolutionReason: status === "RELEASED" ? "Beneficiary left before the cash was counted" : null,
    branch: SAMPLE_BRANCHES[index % SAMPLE_BRANCHES.length],
    reference: `9B4TGA7Y${2000 + index}`,
    beneficiaryName: BENEFICIARIES[index % BENEFICIARIES.length],
    amountMinor: String(320_000 + ((index * 70_919) % 2_400_000)),
    currency: "GMD",
  };
});

const paymentOf = (fullName: string, amountMinor: string) => ({
  beneficiary: { fullName, country: "GM" },
  amountMinor,
  currency: "GMD",
});

export const useSamplePickups = () => {
  const [rows, setRows] = useState(SAMPLE_PICKUP_ROWS);
  const { role, branch } = useBureau();
  const sessionUser = useSession().data?.user;
  const user = { id: sessionUser?.id ?? "", name: sessionUser?.name ?? "" };

  const lookUp = (reference: string): PickupLookup | null => {
    const claimRow = rows.find((row) => row.reference === reference && row.status !== "RELEASED");
    const transfer = FUNDED_TRANSFERS.find((candidate) => candidate.reference === reference);

    if (claimRow) {
      const isOpen = claimRow.status === "CLAIMED";
      const claimedByCaller = isOpen && claimRow.claimedBy.id === user.id;
      const maySeePayment = claimedByCaller || role === "ADMIN";
      return {
        transferId: claimRow.transferId,
        reference,
        state: isOpen ? "CLAIMED" : "PAID",
        claim: isOpen ? { id: claimRow.id, branch: claimRow.branch, claimedAt: claimRow.claimedAt, claimedByCaller } : null,
        payment: maySeePayment ? paymentOf(claimRow.beneficiaryName, claimRow.amountMinor) : null,
      };
    }

    if (!transfer) return null;
    const maySeePayment = transfer.isReady || role === "ADMIN";
    return {
      transferId: transfer.transferId,
      reference,
      state: transfer.isReady ? "READY" : "NOT_READY",
      claim: null,
      payment: maySeePayment ? paymentOf(transfer.beneficiaryName, transfer.amountMinor) : null,
    };
  };

  const claim = (transferId: string, idType: PickupIdType) => {
    const transfer = FUNDED_TRANSFERS.find((candidate) => candidate.transferId === transferId);
    // Mirrors the API, which refuses a claim from a member with no branch.
    if (!transfer || !branch) return;

    const row: PickupRow = {
      id: `claim-${transferId}-${rows.length}`,
      transferId,
      status: "CLAIMED",
      idType,
      claimedBy: { id: user.id, name: user.name },
      claimedAt: new Date(SAMPLE_PICKUP_NOW).toISOString(),
      resolvedBy: null,
      resolvedAt: null,
      resolutionReason: null,
      branch,
      reference: transfer.reference,
      beneficiaryName: transfer.beneficiaryName,
      amountMinor: transfer.amountMinor,
      currency: "GMD",
    };
    setRows([row, ...rows]);
  };

  const resolve = (pickupId: string, outcome: PickupOutcome, reason: string | null) => {
    const resolvedRows = rows.map((row) => {
      if (row.id !== pickupId) return row;
      return { ...row, status: outcome, resolvedBy: { id: user.id, name: user.name }, resolvedAt: new Date(SAMPLE_PICKUP_NOW).toISOString(), resolutionReason: reason };
    });
    setRows(resolvedRows);
  };

  return { rows, lookUp, claim, resolve };
};

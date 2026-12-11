"use client";

import { useState } from "react";

import { useOutstandingFor } from "@/features/settlement/settlement.hooks";
import { MAX_ALLOCATIONS, outstandingFor, previewAllocation, utcToday } from "@/features/settlement/settlement.rules";
import type { AllocationPreview, MockPaymentBody, SettlementPosition, SettlementSide } from "@/features/settlement/settlement.types";
import { parseMinor } from "@/lib/money";
import { positionKey } from "./position-cards";

export type ApplyMode = "OLDEST_DUE" | "SPECIFIC";

/** Form state for recording one payment, and an estimate of the allocation the API will make from it. */
export function useRecordPayment(positions: SettlementPosition[], initialKey: string | null) {
  const initial = positions.find((position) => positionKey(position) === initialKey) ?? positions[0];
  const [connectionId, setConnectionId] = useState(initial.connection.id);
  const [side, setSideState] = useState<SettlementSide>(initial.side);
  const [currency, setCurrencyState] = useState(initial.currency);
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [mode, setMode] = useState<ApplyMode>("OLDEST_DUE");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Changing what the money is for drops any picked items: they belong to the old partner, side or currency.
  const setPartner = (nextId: string) => {
    const first = positions.find((position) => position.connection.id === nextId);
    setConnectionId(nextId);
    if (first) {
      setSideState(first.side);
      setCurrencyState(first.currency);
    }
    setSelectedIds([]);
  };
  const setSide = (next: SettlementSide) => {
    setSideState(next);
    setSelectedIds([]);
  };
  const setCurrency = (next: string) => {
    setCurrencyState(next);
    setSelectedIds([]);
  };
  const toggle = (id: string) => {
    if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter((selected) => selected !== id));
    else if (selectedIds.length < MAX_ALLOCATIONS) setSelectedIds([...selectedIds, id]);
  };

  const target = { connectionId, side, currency };
  const items = useOutstandingFor(target);
  const outstanding = outstandingFor(items.data ?? [], target);
  // The server pays only items due today or earlier, oldest first; this mirrors it as an estimate.
  const today = utcToday();
  const dueQueue = outstanding.filter((obligation) => Date.parse(obligation.dueOn) <= today);
  const picked = outstanding.filter((obligation) => selectedIds.includes(obligation.id));
  const amountMinor = parseMinor(amount, currency);

  let preview: AllocationPreview | null = null;
  if (amountMinor !== null && amountMinor > BigInt(0)) preview = previewAllocation(amountMinor, mode === "OLDEST_DUE" ? dueQueue : picked);

  const hasItems = mode === "OLDEST_DUE" || picked.length > 0;
  let body: MockPaymentBody | null = null;
  if (preview && amountMinor !== null && reference.trim() !== "" && hasItems) {
    body = { connectionId, side, currency, reference: reference.trim(), amountMinor: amountMinor.toString() };
    // Oldest-due leaves the choice to the server, so it allocates against what is due when it runs.
    if (mode === "SPECIFIC") body.obligationIds = picked.map((obligation) => obligation.id);
  }

  return {
    connectionId, side, currency, amount, reference, mode, selectedIds,
    setPartner, setSide, setCurrency, setAmount, setReference, setMode, toggle,
    isLoadingItems: items.isPending, outstanding, dueQueue, picked, preview, body,
    isAmountInvalid: amount.trim() !== "" && amountMinor === null,
  };
}

export type RecordPaymentForm = ReturnType<typeof useRecordPayment>;

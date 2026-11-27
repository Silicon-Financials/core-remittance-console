"use client";

import { useState } from "react";

import { MAX_ALLOCATIONS, outstandingFor, previewAllocation } from "@/features/settlement/settlement.rules";
import { SAMPLE_OBLIGATIONS, SAMPLE_SETTLEMENT_NOW } from "@/features/settlement/settlement.sample";
import type { AllocationPreview, SettlementPosition, SettlementSide } from "@/features/settlement/settlement.types";
import { parseMinor } from "@/lib/money";
import { positionKey } from "./position-cards";

export type ApplyMode = "OLDEST_DUE" | "SPECIFIC";

/** Form state for recording one payment, and the allocation the API would make from it. */
export function useRecordPayment(positions: SettlementPosition[], initialKey: string | null) {
  const initial = positions.find((position) => positionKey(position) === initialKey) ?? positions[0];
  const [connectionId, setConnectionId] = useState(initial.connection.id);
  const [side, setSideState] = useState<SettlementSide>(initial.side);
  const [currency, setCurrencyState] = useState(initial.currency);
  const [amount, setAmount] = useState("");
  const [valueDate, setValueDate] = useState("2026-11-27");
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

  const outstanding = outstandingFor(SAMPLE_OBLIGATIONS, { connectionId, side, currency });
  // Automatic allocation only touches items already due; manual picks follow the same oldest-first order.
  const dueQueue = outstanding.filter((obligation) => Date.parse(obligation.dueOn) <= SAMPLE_SETTLEMENT_NOW).slice(0, MAX_ALLOCATIONS);
  const picked = outstanding.filter((obligation) => selectedIds.includes(obligation.id));
  const amountMinor = parseMinor(amount, currency);

  let preview: AllocationPreview | null = null;
  if (amountMinor !== null && amountMinor > BigInt(0)) preview = previewAllocation(amountMinor, mode === "OLDEST_DUE" ? dueQueue : picked);

  const hasItems = mode === "OLDEST_DUE" || picked.length > 0;
  const isReady = preview !== null && reference.trim() !== "" && valueDate !== "" && hasItems;

  return {
    connectionId, side, currency, amount, valueDate, reference, mode, selectedIds,
    setPartner, setSide, setCurrency, setAmount, setValueDate, setReference, setMode, toggle,
    outstanding, dueQueue, picked, preview, isReady,
    isAmountInvalid: amount.trim() !== "" && amountMinor === null,
  };
}

export type RecordPaymentForm = ReturnType<typeof useRecordPayment>;

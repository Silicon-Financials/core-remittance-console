"use client";

import { useState } from "react";

import { marginBps, pairOffer, parseFeePercent, parseRate, quotePrice } from "@/features/pricing/pricing.rules";
import { SAMPLE_PRICING_NOW } from "@/features/pricing/pricing.sample";
import type { PricePair } from "@/features/pricing/pricing.types";
import { minorToInput, parseMinor } from "@/lib/money";

export type StartMode = "NOW" | "LATER";
const DAY = 86_400_000;

/** A date ("YYYY-MM-DD") and time ("HH:mm") in UTC, the zone The Gambia keeps all year. */
export interface DateTime {
  date: string;
  time: string;
}

const toDateTime = (at: number): DateTime => {
  const iso = new Date(at).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
};

const toTimestamp = (value: DateTime): number | null => {
  const at = Date.parse(`${value.date}T${value.time}:00Z`);
  if (Number.isNaN(at)) return null;
  return at;
};

export interface PriceDraft {
  pairKey: string;
  customerRate: string;
  referenceRate: string;
  referenceSource: string;
  observedAt: DateTime;
  fixedFee: string;
  feePercent: string;
  startMode: StartMode;
  startsAt: DateTime;
  endsAt: DateTime;
}

// Starts from the route's latest version, so a small rate change is a small edit.
const draftFor = (pair: PricePair): PriceDraft => {
  const latest = pair.versions[0];
  return {
    pairKey: pair.key,
    customerRate: latest?.customerRate ?? "",
    referenceRate: latest?.referenceRate ?? "",
    referenceSource: latest?.referenceSource ?? "",
    observedAt: toDateTime(SAMPLE_PRICING_NOW),
    fixedFee: latest ? minorToInput(latest.fixedFeeMinor, pair.corridor.sendCurrency) : "",
    feePercent: latest ? (latest.feeBps / 100).toFixed(2) : "",
    startMode: "NOW",
    startsAt: toDateTime(SAMPLE_PRICING_NOW + DAY),
    endsAt: toDateTime(SAMPLE_PRICING_NOW + 30 * DAY),
  };
};

export function usePublishPrice(pairs: PricePair[], initialKey: string) {
  const [draft, setDraft] = useState(() => draftFor(pairs.find((pair) => pair.key === initialKey) ?? pairs[0]));
  const pair = pairs.find((candidate) => candidate.key === draft.pairKey) ?? pairs[0];
  const { sendCurrency, receiveCurrency } = pair.corridor;
  const now = SAMPLE_PRICING_NOW;

  const customerRate = parseRate(draft.customerRate);
  const referenceRate = parseRate(draft.referenceRate);
  const fixedFeeMinor = parseMinor(draft.fixedFee, sendCurrency);
  const feeBps = parseFeePercent(draft.feePercent);
  const observedAt = toTimestamp(draft.observedAt);
  const startsAt = draft.startMode === "NOW" ? now : toTimestamp(draft.startsAt);
  const endsAt = toTimestamp(draft.endsAt);
  const sourceLength = draft.referenceSource.trim().length;

  // Same checks as the API's publishPriceSchema and publishPrice, in the same order a person fills the form.
  const problems: string[] = [];
  if (customerRate === null) problems.push("Customer rate: a number above zero, up to 10 decimal places.");
  if (referenceRate === null) problems.push("Reference rate: a number above zero, up to 10 decimal places.");
  if (sourceLength < 2 || sourceLength > 100) problems.push("Reference source: 2 to 100 characters.");
  if (observedAt === null || observedAt > now) problems.push("The reference can’t be observed in the future.");
  if (fixedFeeMinor === null) problems.push(`Fixed fee: an amount in ${sendCurrency}, e.g. 1.99.`);
  if (feeBps === null) problems.push("Percentage fee: 0 to 20, up to two decimal places.");
  if (startsAt === null || startsAt < now) problems.push("The start can’t be in the past.");
  if (endsAt === null || (startsAt !== null && endsAt <= startsAt)) problems.push("The end must be after the start.");

  const margin = customerRate !== null && referenceRate !== null ? marginBps(customerRate, referenceRate) : null;
  const sampleAmounts = [BigInt(pair.corridor.minSendMinor), BigInt(pair.corridor.minSendMinor) * BigInt(10), BigInt(pair.corridor.maxSendMinor)];
  const samples = customerRate !== null && fixedFeeMinor !== null && feeBps !== null
    ? sampleAmounts.map((sendMinor) => ({ sendMinor, ...quotePrice({ sendMinor, sendCurrency, receiveCurrency, customerRate, fixedFeeMinor, feeBps }) }))
    : [];

  const selectPair = (key: string) => {
    const next = pairs.find((candidate) => candidate.key === key);
    if (next) setDraft(draftFor(next));
  };

  return {
    draft,
    setDraft,
    selectPair,
    pair,
    offer: pairOffer(pair.versions, now),
    startsAt,
    margin,
    samples,
    problems,
    isReady: problems.length === 0,
  };
}

export type PublishPriceForm = ReturnType<typeof usePublishPrice>;

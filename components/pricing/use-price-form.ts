"use client";

import { useState } from "react";

import { marginBps, parseFeePercent, parseRate, quotePrice } from "@/features/pricing/pricing.rules";
import type { NewPriceInput, PriceBoardRow } from "@/features/pricing/pricing.types";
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

// Starts from the route's price, so a small rate change is a small edit.
const draftFor = (route: PriceBoardRow, openedAt: number): PriceDraft => {
  const latest = route.currentPrice ?? route.nextPrice;
  return {
    customerRate: latest ? latest.customerRate : "",
    referenceRate: latest ? latest.referenceRate : "",
    referenceSource: latest ? latest.referenceSource : "",
    observedAt: toDateTime(openedAt),
    fixedFee: latest ? minorToInput(latest.fixedFeeMinor, route.corridor.sendCurrency) : "",
    feePercent: latest ? (latest.feeBps / 100).toFixed(2) : "",
    startMode: "NOW",
    startsAt: toDateTime(openedAt + DAY),
    endsAt: toDateTime(openedAt + 30 * DAY),
  };
};

export function usePriceForm(route: PriceBoardRow) {
  // The browser's clock, read once: it only fills defaults and catches slips early. The server decides on its own.
  const [openedAt] = useState(() => Date.now());
  const [draft, setDraft] = useState(() => draftFor(route, openedAt));
  const { sendCurrency, receiveCurrency, minSendMinor, maxSendMinor } = route.corridor;

  const customerRate = parseRate(draft.customerRate);
  const referenceRate = parseRate(draft.referenceRate);
  const fixedFeeMinor = parseMinor(draft.fixedFee, sendCurrency);
  const feeBps = parseFeePercent(draft.feePercent);
  const observedAt = toTimestamp(draft.observedAt);
  const startsLater = draft.startMode === "LATER";
  const startsAt = startsLater ? toTimestamp(draft.startsAt) : openedAt;
  const endsAt = toTimestamp(draft.endsAt);
  const sourceLength = draft.referenceSource.trim().length;

  // Same checks as the API's publishPriceSchema and publishPrice, in the same order a person fills the form.
  const problems: string[] = [];
  if (customerRate === null) problems.push("Customer rate: a number above zero, up to 10 decimal places.");
  if (referenceRate === null) problems.push("Reference rate: a number above zero, up to 10 decimal places.");
  if (sourceLength < 2 || sourceLength > 100) problems.push("Reference source: 2 to 100 characters.");
  if (observedAt === null || observedAt > openedAt) problems.push("The reference can’t be observed in the future.");
  if (fixedFeeMinor === null) problems.push(`Fixed fee: an amount in ${sendCurrency}, e.g. 1.99.`);
  if (feeBps === null) problems.push("Percentage fee: 0 to 20, up to two decimal places.");
  if (startsAt === null || startsAt < openedAt) problems.push("The start can’t be in the past.");
  if (endsAt === null || (startsAt !== null && endsAt <= startsAt)) problems.push("The end must be after the start.");

  let margin: bigint | null = null;
  if (customerRate !== null && referenceRate !== null) margin = marginBps(customerRate, referenceRate);

  // The smallest transfer, ten times that, and the largest, priced the way a quote would be.
  const sampleAmounts = [BigInt(minSendMinor), BigInt(minSendMinor) * BigInt(10), BigInt(maxSendMinor)];
  let samples: { sendMinor: bigint; feeMinor: bigint; receiveMinor: bigint }[] = [];
  if (customerRate !== null && fixedFeeMinor !== null && feeBps !== null) {
    samples = sampleAmounts.map((sendMinor) => ({ sendMinor, ...quotePrice({ sendMinor, sendCurrency, receiveCurrency, customerRate, fixedFeeMinor, feeBps }) }));
  }

  // What gets posted; null until every field is valid.
  let input: NewPriceInput | null = null;
  if (problems.length === 0 && fixedFeeMinor !== null && feeBps !== null && observedAt !== null && endsAt !== null) {
    input = {
      fundingMethod: route.fundingMethod,
      payoutMethod: route.payoutMethod,
      customerRate: draft.customerRate.trim(),
      referenceRate: draft.referenceRate.trim(),
      referenceSource: draft.referenceSource.trim(),
      referenceObservedAt: new Date(observedAt).toISOString(),
      fixedFeeMinor: String(fixedFeeMinor),
      feeBps,
      validUntil: new Date(endsAt).toISOString(),
    };
    // "Now" sends no start: the server stamps its own clock, so a browser clock that runs behind can't make it "past".
    if (startsLater && startsAt !== null) input.validFrom = new Date(startsAt).toISOString();
  }

  return { draft, setDraft, route, startsLater, startsAt, margin, samples, problems, input };
}

export type PriceForm = ReturnType<typeof usePriceForm>;

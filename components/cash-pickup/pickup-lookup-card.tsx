"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PickupIdType, PickupLookup } from "@/features/cash-pickup/cash-pickup.types";
import { LookupResult } from "./lookup-result";

const REFERENCE_LENGTH = 12;

interface PickupLookupCardProps {
  result: PickupLookup | null;
  missedReference: string | null;
  /** A lookup, claim or confirm is in flight; nothing about paying is shown until it settles. */
  isChecking: boolean;
  onLookUp: (reference: string) => void;
  onClaim: (idType: PickupIdType) => void;
  onConfirm: () => void;
}

export function PickupLookupCard({ result, missedReference, isChecking, onLookUp, onClaim, onConfirm }: PickupLookupCardProps) {
  const [reference, setReference] = useState("");

  // Lookup is rate limited, so it runs on submit and never while typing.
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onLookUp(reference.trim().toUpperCase());
  };

  return (
    <Card className="gap-0 px-5 py-5">
      <form onSubmit={handleSubmit}>
        <Label htmlFor="pickup-reference">Transfer reference</Label>
        <div className="mt-2 flex gap-2">
          <Input
            id="pickup-reference"
            value={reference}
            maxLength={REFERENCE_LENGTH}
            autoComplete="off"
            spellCheck={false}
            placeholder="12 characters"
            className="h-9 font-mono uppercase placeholder:font-sans placeholder:normal-case"
            onChange={(event) => setReference(event.target.value)}
          />
          <Button type="submit" className="h-9 px-4" disabled={reference.trim() === "" || isChecking}>Look up</Button>
        </div>
      </form>
      <div className="mt-4 flex flex-1 flex-col border-t border-dashed pt-4" aria-live="polite">
        {result && <LookupResult key={`${result.reference}-${result.state}`} result={result} onClaim={onClaim} onConfirm={onConfirm} />}
        {missedReference && (
          <p className="text-[13px]">
            No cash pickup found for <span className="font-mono">{missedReference}</span>.
            <span className="text-muted-foreground"> Check it with the beneficiary.</span>
          </p>
        )}
        {isChecking && <p className="text-[13px] text-muted-foreground">Checking with the server…</p>}
        {!isChecking && !result && !missedReference && (
          <p className="text-[13px] text-muted-foreground">The amount and beneficiary appear here when the transfer can be paid.</p>
        )}
      </div>
    </Card>
  );
}

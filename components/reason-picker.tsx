"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// Same limits as the API's reasonSchema.
const MIN_REASON = 5;
const MAX_REASON = 500;
const OTHER = "Other";

interface ReasonPickerProps {
  reasons: string[];
  /** Called with a valid reason, or null while none is chosen or "Other" is too short. */
  onChange: (reason: string | null) => void;
}

export function ReasonPicker({ reasons, onChange }: ReasonPickerProps) {
  const [choice, setChoice] = useState<string | null>(null);
  const [otherReason, setOtherReason] = useState("");

  const choose = (option: string) => {
    setChoice(option);
    if (option !== OTHER) onChange(option);
    if (option === OTHER) onChange(otherReason.trim().length >= MIN_REASON ? otherReason.trim() : null);
  };

  const typeOther = (text: string) => {
    setOtherReason(text);
    onChange(text.trim().length >= MIN_REASON ? text.trim() : null);
  };

  return (
    <div className="text-start">
      <p id="reason-picker" className="text-xs text-muted-foreground">Reason, kept in the audit log</p>
      <div role="radiogroup" aria-labelledby="reason-picker" className="mt-2 flex flex-wrap gap-1.5">
        {[...reasons, OTHER].map((option) => (
          <Button
            key={option}
            role="radio"
            aria-checked={choice === option}
            variant={choice === option ? "secondary" : "outline"}
            size="sm"
            className={choice === option ? "ring-2 ring-ring/40" : "text-muted-foreground"}
            onClick={() => choose(option)}
          >
            {option}
          </Button>
        ))}
      </div>
      {choice === OTHER && (
        <Textarea
          autoFocus
          rows={2}
          maxLength={MAX_REASON}
          aria-label="Other reason"
          placeholder={`At least ${MIN_REASON} characters`}
          value={otherReason}
          className="mt-2"
          onChange={(event) => typeOther(event.target.value)}
        />
      )}
    </div>
  );
}

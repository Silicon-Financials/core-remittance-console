"use client";

import { isAxiosError } from "axios";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { apiErrorMessage } from "@/lib/api-error";
import { PAYOUT_FUNDING, type PayoutFunding as Funding } from "@/features/partner/partner.labels";
import { useSavePayoutFunding } from "@/features/partner/partner.hooks";
import type { PartnerRow } from "@/features/partner/partner.types";

const MODES: Funding[] = ["ADVANCE", "LATER"];

/** How this partner's payouts are funded. Collections are unaffected: they always settle on the terms below. */
export function PayoutFunding({ partner }: { partner: PartnerRow }) {
  const saved: Funding = partner.payoutPrefunded ? "ADVANCE" : "LATER";
  const [choice, setChoice] = useState<Funding>(saved);
  const save = useSavePayoutFunding();
  const isOurs = partner.managedBy === "TENANT";
  // The API's 409 says what blocks the change; other failures have already toasted.
  const isBlocked = isAxiosError(save.error) && save.error.response?.status === 409;
  const blockedReason = isBlocked ? apiErrorMessage(save.error) : null;
  const balanceNote = "Before turning on a payout route, set up a balance account in the payout currency.";

  const pick = (next: Funding) => {
    setChoice(next);
    save.reset();
  };

  // A blocked change snaps back, so the dialog never shows a mode that isn't saved.
  const submit = () =>
    save.mutate({ partnerId: partner.id, payoutPrefunded: choice === "ADVANCE" }, { onError: () => setChoice(saved) });

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-muted-foreground">Payout funding</h3>
      {!isOurs && <p className="text-sm">{PAYOUT_FUNDING[saved].detail}</p>}
      {!isOurs && saved === "ADVANCE" && <p className="text-xs text-muted-foreground">{balanceNote}</p>}
      {isOurs && (
        <RadioGroup value={choice} disabled={save.isPending} onValueChange={(next) => pick(next as Funding)} aria-label="Payout funding">
          {MODES.map((mode) => (
            <label key={mode} className="flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 has-data-checked:border-primary">
              <RadioGroupItem value={mode} className="mt-0.5" />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{PAYOUT_FUNDING[mode].label}</span>
                <span className="text-[13px] text-muted-foreground">{PAYOUT_FUNDING[mode].detail}</span>
                {mode === "ADVANCE" && <span className="mt-1 text-xs text-muted-foreground">{balanceNote}</span>}
              </span>
            </label>
          ))}
        </RadioGroup>
      )}
      {blockedReason && <p role="alert" className="text-[13px] text-destructive">{blockedReason}</p>}
      {isOurs && choice !== saved && (
        <div className="flex justify-end">
          <Button disabled={save.isPending} onClick={submit}>Save</Button>
        </div>
      )}
    </section>
  );
}

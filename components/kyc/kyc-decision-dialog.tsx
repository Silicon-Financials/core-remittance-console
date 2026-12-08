"use client";

import { useState, type ReactNode } from "react";

import { KycReviewIcon } from "@/components/icons/operations-icons";
import { ReasonPicker } from "@/components/reason-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { KYC_DECISIONS } from "@/features/kyc/kyc.actions";
import type { KycDecision, KycDecisionInput } from "@/features/kyc/kyc.types";

// Same limit as the API's customerMessage.
const MAX_MESSAGE = 500;

interface KycDecisionDialogProps {
  decision: KycDecision;
  /** One line naming the customer. */
  summary: ReactNode;
  isSaving: boolean;
  onConfirm: (input: KycDecisionInput) => void;
  onClose: () => void;
}

/** Two separate fields: the reason is for the audit log, the message is what the customer's app shows. */
export function KycDecisionDialog({ decision, summary, isSaving, onConfirm, onClose }: KycDecisionDialogProps) {
  const copy = KYC_DECISIONS[decision];
  const [reason, setReason] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const trimmedMessage = message.trim();

  const needsReason = copy.reasons !== undefined;
  const hasReason = !needsReason || reason !== null;
  const hasMessage = copy.customerMessage !== "REQUIRED" || trimmedMessage !== "";
  const isReady = hasReason && hasMessage && !isSaving;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const confirm = () => {
    const input: KycDecisionInput = { decision };
    if (reason !== null) input.reason = reason;
    if (copy.customerMessage !== "HIDDEN" && trimmedMessage !== "") input.customerMessage = trimmedMessage;
    onConfirm(input);
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 px-6 pt-8 pb-5 text-center sm:max-w-[440px]">
        <div className="mx-auto flex size-28 items-center justify-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[10px_10px]">
          <span className={`flex size-14 items-center justify-center rounded-2xl border bg-card shadow-sm ${copy.isDestructive ? "text-destructive" : "text-primary"}`}>
            <KycReviewIcon className="size-7" />
          </span>
        </div>
        <DialogTitle className="mt-4 text-lg font-semibold">{copy.title}</DialogTitle>
        <DialogDescription className="mt-2 text-[13px] leading-relaxed">{copy.description}</DialogDescription>
        <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[13px]">{summary}</p>

        {copy.reasons && <div className="mt-5"><ReasonPicker reasons={copy.reasons} onChange={setReason} /></div>}

        {copy.customerMessage !== "HIDDEN" && (
          <div className="mt-5 text-start">
            <label htmlFor="kyc-customer-message" className="text-xs text-muted-foreground">
              Message to the customer{copy.customerMessage === "OPTIONAL" ? ", optional" : ""}
            </label>
            <Textarea
              id="kyc-customer-message"
              rows={3}
              maxLength={MAX_MESSAGE}
              placeholder={copy.customerMessage === "REQUIRED" ? "Tell them what to fix, e.g. upload a clearer photo of your passport." : "Shown in their app."}
              value={message}
              className="mt-2"
              onChange={(event) => setMessage(event.target.value)}
            />
            <p className="mt-1.5 text-[11px] text-muted-foreground">Shown in their app. The reason above is not.</p>
          </div>
        )}

        <Button size="lg" variant={copy.isDestructive ? "destructive" : "default"} disabled={!isReady} className="mt-6 h-10 w-full" onClick={confirm}>
          {isSaving ? "Saving…" : copy.confirmLabel}
        </Button>
        <Button variant="ghost" className="mt-1 w-full text-muted-foreground" onClick={onClose}>Not now</Button>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState, type ReactNode } from "react";

import type { IconComponent } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

// Same limits as the API's reasonSchema.
const MIN_REASON = 5;
const MAX_REASON = 500;
const OTHER = "Other";

export interface ConfirmCopy {
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  /** Preset audit reasons; omit when the API takes none. */
  reasons?: string[];
}

interface ConfirmDialogProps extends ConfirmCopy {
  icon: IconComponent;
  /** One line naming the record, e.g. the amount and beneficiary. */
  summary: ReactNode;
  onConfirm: (reason: string | null) => void;
  onClose: () => void;
}

export function ConfirmDialog({ icon: Icon, title, description, confirmLabel, isDestructive = false, reasons, summary, onConfirm, onClose }: ConfirmDialogProps) {
  const [choice, setChoice] = useState<string | null>(null);
  const [otherReason, setOtherReason] = useState("");

  const needsReason = reasons !== undefined;
  const isOther = choice === OTHER;
  let reason: string | null = choice;
  if (isOther) reason = otherReason.trim();
  const isReady = !needsReason || (reason !== null && reason.length >= MIN_REASON);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const confirm = () => {
    if (isReady) onConfirm(needsReason ? reason : null);
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 px-6 pt-8 pb-5 text-center sm:max-w-[420px]">
        <div className="mx-auto flex size-28 items-center justify-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[10px_10px]">
          <span className={`flex size-14 items-center justify-center rounded-2xl border bg-card shadow-sm ${isDestructive ? "text-destructive" : "text-primary"}`}>
            <Icon className="size-7" />
          </span>
        </div>
        <DialogTitle className="mt-4 text-lg font-semibold">{title}</DialogTitle>
        <DialogDescription className="mt-2 text-[13px] leading-relaxed">{description}</DialogDescription>
        <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[13px] tabular-nums">{summary}</p>

        {reasons && (
          <div className="mt-5 text-start">
            <p id="confirm-reason" className="text-xs text-muted-foreground">Reason, kept in the audit log</p>
            <div role="radiogroup" aria-labelledby="confirm-reason" className="mt-2 flex flex-wrap gap-1.5">
              {[...reasons, OTHER].map((option) => (
                <Button
                  key={option}
                  role="radio"
                  aria-checked={choice === option}
                  variant={choice === option ? "secondary" : "outline"}
                  size="sm"
                  className={choice === option ? "ring-2 ring-ring/40" : "text-muted-foreground"}
                  onClick={() => setChoice(option)}
                >
                  {option}
                </Button>
              ))}
            </div>
            {isOther && (
              <Textarea
                autoFocus
                rows={2}
                maxLength={MAX_REASON}
                aria-label="Other reason"
                placeholder={`At least ${MIN_REASON} characters`}
                value={otherReason}
                className="mt-2"
                onChange={(event) => setOtherReason(event.target.value)}
              />
            )}
          </div>
        )}

        <Button size="lg" variant={isDestructive ? "destructive" : "default"} disabled={!isReady} className="mt-6 h-10 w-full" onClick={confirm}>
          {confirmLabel}
        </Button>
        <Button variant="ghost" className="mt-1 w-full text-muted-foreground" onClick={onClose}>Not now</Button>
      </DialogContent>
    </Dialog>
  );
}

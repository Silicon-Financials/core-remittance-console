"use client";

import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Same limits as the API's reasonSchema.
const MIN_REASON = 5;
const MAX_REASON = 500;

interface ReasonDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  isDestructive?: boolean;
  /** A summary of the record being acted on. */
  children: ReactNode;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}

export function ReasonDialog({ title, description, submitLabel, isDestructive = false, children, onSubmit, onClose }: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const [hasTried, setTried] = useState(false);
  const isTooShort = reason.trim().length < MIN_REASON;
  const showError = hasTried && isTooShort;

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  const submit = () => {
    setTried(true);
    if (!isTooShort) onSubmit(reason.trim());
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">{description}</DialogDescription>
        </div>
        <div className="flex flex-col gap-4 px-5 py-4">
          <div className="rounded-xl border p-3.5 text-[13px]">{children}</div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="action-reason">Reason</Label>
            <Textarea
              id="action-reason"
              rows={3}
              maxLength={MAX_REASON}
              value={reason}
              aria-invalid={showError}
              aria-describedby="action-reason-hint"
              onChange={(event) => setReason(event.target.value)}
            />
            <p id="action-reason-hint" className={`text-xs ${showError ? "text-destructive" : "text-muted-foreground"}`}>
              {showError ? `Give at least ${MIN_REASON} characters.` : "Kept in the audit log."}
            </p>
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Back</Button>
          <Button variant={isDestructive ? "destructive" : "default"} className="flex-1" onClick={submit}>{submitLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

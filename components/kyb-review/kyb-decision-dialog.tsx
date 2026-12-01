"use client";

import { useState } from "react";

import { ReasonPicker } from "@/components/reason-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { KYB_DECISION, MAX_BUREAU_MESSAGE } from "@/features/kyb/kyb.review";
import type { KybDecision } from "@/features/kyb/kyb.types";

interface KybDecisionDialogProps {
  decision: KybDecision;
  bureauName: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Two separate things: a private reason for the audit log, and a message the bureau reads. */
export function KybDecisionDialog({ decision, bureauName, onConfirm, onClose }: KybDecisionDialogProps) {
  const copy = KYB_DECISION[decision];
  const [reason, setReason] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const needsReason = copy.reasons !== null;
  const isReady = (!needsReason || reason !== null) && (!copy.isMessageRequired || message.trim() !== "");

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">{copy.description}</DialogDescription>
          <p className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-[13px] font-medium">{bureauName}</p>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          {copy.reasons && (
            <div className="flex flex-col gap-1.5">
              <ReasonPicker reasons={copy.reasons} onChange={setReason} />
              <p className="text-xs text-muted-foreground">Private: only Gomindz sees this.</p>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Label htmlFor="kyb-bureau-message">{copy.messageLabel}</Label>
            <Textarea
              id="kyb-bureau-message"
              rows={4}
              maxLength={MAX_BUREAU_MESSAGE}
              placeholder={copy.messagePlaceholder}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />
            <p className="flex justify-between text-xs text-muted-foreground">
              <span>The bureau sees this on its verification page.</span>
              <span className="tabular-nums">{message.length}/{MAX_BUREAU_MESSAGE}</span>
            </p>
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" variant={copy.isDestructive ? "destructive" : "default"} disabled={!isReady} onClick={onConfirm}>{copy.confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

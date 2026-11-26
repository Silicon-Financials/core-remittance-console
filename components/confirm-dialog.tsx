"use client";

import { useState, type ReactNode } from "react";

import type { IconComponent } from "@/components/icons/icon";
import { ReasonPicker } from "@/components/reason-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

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
  const [reason, setReason] = useState<string | null>(null);
  const needsReason = reasons !== undefined;
  const isReady = !needsReason || reason !== null;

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

        {reasons && <div className="mt-5"><ReasonPicker reasons={reasons} onChange={setReason} /></div>}

        <Button size="lg" variant={isDestructive ? "destructive" : "default"} disabled={!isReady} className="mt-6 h-10 w-full" onClick={confirm}>
          {confirmLabel}
        </Button>
        <Button variant="ghost" className="mt-1 w-full text-muted-foreground" onClick={onClose}>Not now</Button>
      </DialogContent>
    </Dialog>
  );
}

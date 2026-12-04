"use client";

import { useState } from "react";

import type { TenantRole } from "@/components/app-shell/shell.types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_FILTER, ROLE_PURPOSE } from "@/features/staff/staff.labels";
import { inviteProblem } from "@/features/staff/staff.rules";
import type { InviteInput } from "@/features/staff/staff.types";

const ROLES = Object.keys(ROLE_FILTER) as TenantRole[];

interface InviteDialogProps {
  isSending: boolean;
  onSend: (input: InviteInput) => void;
  onClose: () => void;
}

export function InviteDialog({ isSending, onSend, onClose }: InviteDialogProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TenantRole | null>(null);
  const [lastSend, setLastSend] = useState<InviteInput | null>(null);
  const problem = inviteProblem(email);

  const send = () => {
    if (role === null) return;
    const address = email.trim().toLowerCase();

    // A retry of the same email and role reuses its key, so a send that already went through is not repeated.
    let idempotencyKey = crypto.randomUUID();
    if (lastSend && lastSend.email === address && lastSend.role === role) idempotencyKey = lastSend.idempotencyKey;

    const input = { email: address, role, idempotencyKey };
    setLastSend(input);
    onSend(input);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>Invite someone</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">They get an email with a link to join. The link works for 7 days.</DialogDescription>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input id="invite-email" type="email" autoFocus placeholder="name@example.com" value={email} className="h-9" onChange={(event) => setEmail(event.target.value)} />
            {problem && email.trim() !== "" && <p className="text-xs text-destructive">{problem}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <Label id="invite-role">What they’ll do</Label>
            <div role="radiogroup" aria-labelledby="invite-role" className="flex flex-col gap-1.5">
              {ROLES.map((option) => {
                const isChosen = role === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isChosen}
                    onClick={() => setRole(option)}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 ${isChosen ? "border-primary bg-primary/5" : "hover:bg-muted/50"}`}
                  >
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${ROLE_FILTER[option].dot}`} />
                    <span className="leading-tight">
                      <span className="block text-[13px] font-medium">{ROLE_FILTER[option].label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{ROLE_PURPOSE[option]}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {role === "OPERATIONS" && <p className="text-xs text-muted-foreground">Once they’ve joined, give them a branch so they can pay out cash.</p>}
          </div>
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null || role === null || isSending} onClick={send}>Send invitation</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

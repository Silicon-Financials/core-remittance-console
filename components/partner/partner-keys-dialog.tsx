"use client";

import { useState } from "react";
import { CopyIcon, EyeIcon, EyeOffIcon, LockIcon, SparklesIcon } from "lucide-react";

import { FieldRow } from "@/components/field-row";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { generateWebhookSecret, MIN_WEBHOOK_SECRET, secretsProblem, type CredentialField } from "@/features/partner/partner.secrets";
import type { PartnerConnection } from "@/features/partner/partner.types";
import { toast } from "@/lib/toast";
import { CredentialRows } from "./credential-rows";

interface PartnerKeysDialogProps {
  partner: PartnerConnection;
  onSave: () => void;
  onClose: () => void;
}

/** Write-only: what is saved here is encrypted on the server and never shown again, only "Saved". */
export function PartnerKeysDialog({ partner, onSave, onClose }: PartnerKeysDialogProps) {
  const [credentials, setCredentials] = useState<CredentialField[]>([{ name: "", value: "" }]);
  const [webhookSecret, setWebhookSecret] = useState("");
  const [isShown, setShown] = useState(false);
  const problem = secretsProblem({ credentials, webhookSecret, needsWebhookSecret: partner.needsWebhookSecret });
  const isReplacing = partner.hasCredentials || partner.hasWebhookSecret;
  const hasTyped = webhookSecret !== "" || credentials.some((field) => field.name !== "" || field.value !== "");

  const copyWebhookUrl = async () => {
    if (!partner.webhookUrl) return;
    await navigator.clipboard.writeText(partner.webhookUrl);
    toast.success("Webhook URL copied");
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) onClose();
  };

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-lg">
        <div className="border-b px-5 py-4 pe-12">
          <DialogTitle>{isReplacing ? "Replace" : "Add"} keys for {partner.label}</DialogTitle>
          <DialogDescription className="mt-1.5 text-[13px]">
            Copy them from the provider’s dashboard for account <span className="font-mono">{partner.accountRef ?? partner.providerKey}</span>.
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-5 px-5 py-5">
          {partner.needsCredentials && (
            <FieldRow label="API credentials" hint={partner.hasCredentials ? "Leave empty to keep the saved credentials." : undefined}>
              <CredentialRows fields={credentials} isShown={isShown} onChange={setCredentials} />
            </FieldRow>
          )}
          {partner.needsWebhookSecret && (
            <FieldRow label="Webhook secret" hint={`At least ${MIN_WEBHOOK_SECRET} characters. Generate one, then paste it into the provider’s webhook settings.`}>
              <InputGroup className="h-8">
                <InputGroupInput
                  type={isShown ? "text" : "password"}
                  autoComplete="off"
                  aria-label="Webhook secret"
                  placeholder={partner.hasWebhookSecret ? "Leave empty to keep the saved secret" : "Paste or generate"}
                  value={webhookSecret}
                  className="font-mono text-xs"
                  onChange={(event) => setWebhookSecret(event.target.value)}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton size="xs" onClick={() => setWebhookSecret(generateWebhookSecret())}><SparklesIcon />Generate</InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </FieldRow>
          )}
          {partner.needsWebhookSecret && partner.webhookUrl && (
            <FieldRow label="Webhook URL to give the provider">
              <div className="flex h-8 items-center gap-2 rounded-lg border border-border/60 bg-muted/40 ps-2.5 pe-1">
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-foreground/80">{partner.webhookUrl}</span>
                <Button variant="ghost" size="icon-xs" aria-label="Copy webhook URL" onClick={copyWebhookUrl}><CopyIcon /></Button>
              </div>
            </FieldRow>
          )}
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <LockIcon className="mt-0.5 size-3.5 shrink-0" />Encrypted when saved and never shown again. To change them later, replace them here.
            </p>
            <Button variant="ghost" size="sm" className="shrink-0 text-muted-foreground" onClick={() => setShown(!isShown)}>
              {isShown ? <EyeOffIcon /> : <EyeIcon />}{isShown ? "Hide" : "Show"}
            </Button>
          </div>
          {problem && hasTyped && <p className="text-xs text-destructive">{problem}</p>}
        </div>
        <div className="flex gap-2 border-t px-5 py-3.5">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" disabled={problem !== null} onClick={onSave}>Save keys</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { CheckIcon, ExternalLinkIcon, FileTextIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DOCUMENT_TYPE, KYB_STATUS } from "@/features/kyb/kyb.labels";
import { reviewChecklist } from "@/features/kyb/kyb.review";
import { formatBytes } from "@/features/kyb/kyb.rules";
import type { KybDecision, KybFile, KybQueueItem } from "@/features/kyb/kyb.types";
import { formatDay } from "@/lib/date";
import { toast } from "@/lib/toast";

const FILE_KIND: Record<string, string> = { "application/pdf": "PDF", "image/jpeg": "JPG", "image/png": "PNG" };

interface KybFilePaneProps {
  item: KybQueueItem;
  file: KybFile;
  onDecide: (decision: KybDecision) => void;
}

/** Everything the bureau sent, laid out to check against its documents, with the decision at the bottom. */
export function KybFilePane({ item, file, onDecide }: KybFilePaneProps) {
  const requirements = reviewChecklist(file);
  const metCount = requirements.filter((requirement) => requirement.isMet).length;
  const details = [
    { label: "Legal name", value: file.legalName },
    { label: "Registration number", value: file.registrationNumber },
    { label: "Operating licence", value: file.licenceNumber },
    { label: "Tax ID (TIN)", value: file.tinNumber },
    { label: "Registered address", value: file.registeredAddress },
  ];
  // Opening asks the API for a short-lived signed link, and the API records who looked.
  const open = () => toast("Sample data: this would open the document; the view is recorded in the audit log");

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-medium">{item.tenantName}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Sent {formatDay(item.submittedAt)} · {KYB_STATUS[file.status].label}</p>
        </div>
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">{metCount} of {requirements.length} provided</span>
      </div>

      <div className="no-scrollbar flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
        {file.bureauMessage && (
          <p className="rounded-xl bg-warning px-4 py-3 text-[13px] text-warning-foreground">Last asked: {file.bureauMessage}</p>
        )}
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">What they told us</h3>
          <dl className="grid gap-x-4 gap-y-3 rounded-xl border px-4 py-3.5 text-[13px] sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label} className={label === "Registered address" ? "sm:col-span-2" : ""}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className={`mt-0.5 ${value ? "font-medium" : "text-muted-foreground"}`}>{value ?? "Not given"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">Documents</h3>
          <ul className="divide-y rounded-xl border">
            {file.documents.map((document) => (
              <li key={document.id} className="flex items-center gap-3 px-4 py-3">
                <FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-medium">{DOCUMENT_TYPE[document.type].label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">{FILE_KIND[document.contentType] ?? "File"} · {formatBytes(document.sizeBytes)}</span>
                </span>
                <Button variant="outline" size="sm" onClick={open}><ExternalLinkIcon />Open</Button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">Each time a document is opened, it’s recorded in the audit log.</p>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">Checklist</h3>
          <ul className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
            {requirements.map((requirement) => (
              <li key={requirement.anchor} className="flex items-center gap-2 text-[13px]">
                {requirement.isMet && <CheckIcon className="size-3.5 text-emerald-600" strokeWidth={3} />}
                {!requirement.isMet && <XIcon className="size-3.5 text-red-500" strokeWidth={3} />}
                <span className={requirement.isMet ? "text-muted-foreground" : "font-medium"}>{requirement.label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {file.status === "PENDING_REVIEW" && (
        <div className="flex flex-wrap justify-end gap-2 border-t px-5 py-3">
          <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onDecide("REJECTED")}>Reject</Button>
          <Button variant="outline" onClick={() => onDecide("CHANGES_REQUESTED")}>Ask for changes</Button>
          <Button onClick={() => onDecide("APPROVED")}>Approve</Button>
        </div>
      )}
    </div>
  );
}

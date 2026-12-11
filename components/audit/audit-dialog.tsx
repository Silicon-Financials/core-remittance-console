"use client";

import { ArrowRightIcon, ChevronDownIcon } from "lucide-react";

import { RecordDialog } from "@/components/record-dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AUDIT_AREA } from "@/features/audit/audit.labels";
import { actorLabel, changedFields, describeEvent, fieldLabel, formatValue } from "@/features/audit/audit.rules";
import type { AuditEvent } from "@/features/audit/audit.types";
import { formatDay, formatTime } from "@/lib/date";
import { describeUserAgent } from "@/lib/user-agent";

interface AuditDialogProps {
  event: AuditEvent;
  /** Platform staff also see the event's own ID, request ID and raw user agent; a bureau sees the affected record only. */
  showDiagnostics: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** One event: who did what and when, the reason they gave, what changed, and the request it came from. */
export function AuditDialog({ event, showDiagnostics, isOpen, onOpenChange }: AuditDialogProps) {
  const action = describeEvent(event);
  const fields = changedFields(event);
  const client = event.userAgent ? describeUserAgent(event.userAgent) : null;
  const technical = [{ label: "Record", value: `${event.resourceType} · ${event.resourceId}` }];
  if (showDiagnostics) {
    technical.unshift({ label: "Event ID", value: event.id });
    technical.push({ label: "Request ID", value: event.requestId ?? "—" });
    technical.push({ label: "User agent", value: event.userAgent ?? "—" });
  }
  let copy: { label: string; value: string } | undefined = undefined;
  if (showDiagnostics) copy = { label: "Event ID", value: event.id };

  return (
    <RecordDialog title={action.label} copy={copy} isOpen={isOpen} onOpenChange={onOpenChange}>
      <div className="flex flex-col gap-6 px-5 pt-3 pb-2">
        <dl className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 text-[13px]">
          <dt className="text-muted-foreground">Who</dt>
          <dd>{actorLabel(event)}</dd>
          <dt className="text-muted-foreground">When</dt>
          <dd className="tabular-nums">{formatDay(event.occurredAt)}, {formatTime(event.occurredAt)} UTC</dd>
          <dt className="text-muted-foreground">Area</dt>
          <dd className="flex items-center gap-2">
            {AUDIT_AREA[action.area].label}
            {action.isSensitive && <span className="rounded-full bg-warning px-1.5 py-0.5 text-[10px] font-medium text-warning-foreground">Sensitive</span>}
          </dd>
          {/* Automatic and command-line events come from no person's device, so they have none of these. */}
          <dt className="text-muted-foreground">IP address</dt>
          <dd className="font-mono text-xs">{event.ipAddress ?? "None, not from a person’s device"}</dd>
          {client && (
            <>
              <dt className="text-muted-foreground">Device</dt>
              <dd>{client.device}</dd>
              <dt className="text-muted-foreground">Browser</dt>
              <dd>{client.browser}</dd>
            </>
          )}
        </dl>

        {event.reason && (
          <section className="flex flex-col gap-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">Reason given</h3>
            <p className="rounded-xl bg-muted/50 px-4 py-3 text-[13px] leading-relaxed">“{event.reason}”</p>
          </section>
        )}

        {fields.length > 0 && (
          <section className="flex flex-col gap-1.5">
            <h3 className="text-xs font-medium text-muted-foreground">What changed</h3>
            <ul className="divide-y rounded-xl border text-[13px]">
              {fields.map(({ field, before, after }) => (
                <li key={field} className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 py-2.5">
                  <span className="truncate text-muted-foreground">{fieldLabel(field)}</span>
                  <span className="truncate text-muted-foreground line-through decoration-muted-foreground/40">{formatValue(before)}</span>
                  <ArrowRightIcon className="size-3 text-muted-foreground" />
                  <span className="truncate font-medium">{formatValue(after)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Collapsible>
          <CollapsibleTrigger className="group flex items-center gap-1.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground">
            Technical details
            <ChevronDownIcon className="size-3.5 transition-transform group-data-panel-open:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <dl className="mt-3 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-xs">
              {technical.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="font-mono break-all">{row.value}</dd>
                </div>
              ))}
            </dl>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </RecordDialog>
  );
}

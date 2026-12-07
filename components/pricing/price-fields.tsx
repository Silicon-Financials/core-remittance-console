"use client";

import { DatePicker } from "@/components/date-picker";
import { Segmented } from "@/components/overview/segmented";
import { TimePicker } from "@/components/time-picker";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import type { DateTime, PriceForm, StartMode } from "./use-price-form";

const START_MODES: { value: StartMode; label: string }[] = [
  { value: "NOW", label: "Now" },
  { value: "LATER", label: "Later" },
];

function DateTimeField({ id, label, value, onChange }: { id: string; label: string; value: DateTime; onChange: (value: DateTime) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-2">
        <DatePicker id={id} value={value.date} onChange={(date) => onChange({ ...value, date })} />
        <TimePicker label={`${label}, time in UTC`} value={value.time} onChange={(time) => onChange({ ...value, time })} />
      </div>
    </div>
  );
}

export function PriceFields({ form }: { form: PriceForm }) {
  const { draft, setDraft } = form;
  const { sendCurrency, receiveCurrency } = form.route.corridor;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price-customer">Customer rate</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="price-customer" inputMode="decimal" value={draft.customerRate} className="tabular-nums" onChange={(event) => setDraft({ ...draft, customerRate: event.target.value })} />
            <InputGroupAddon align="inline-end">{receiveCurrency} per {sendCurrency}</InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="price-reference">Reference rate</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="price-reference" inputMode="decimal" value={draft.referenceRate} className="tabular-nums" onChange={(event) => setDraft({ ...draft, referenceRate: event.target.value })} />
            <InputGroupAddon align="inline-end">{receiveCurrency} per {sendCurrency}</InputGroupAddon>
          </InputGroup>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="price-source">Reference source</Label>
        <Input id="price-source" maxLength={100} placeholder="e.g. Central Bank of The Gambia mid-rate" value={draft.referenceSource} className="h-9" onChange={(event) => setDraft({ ...draft, referenceSource: event.target.value })} />
      </div>
      <DateTimeField id="price-observed" label="Reference observed" value={draft.observedAt} onChange={(observedAt) => setDraft({ ...draft, observedAt })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="price-fixed-fee">Fixed fee</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="price-fixed-fee" inputMode="decimal" value={draft.fixedFee} className="tabular-nums" onChange={(event) => setDraft({ ...draft, fixedFee: event.target.value })} />
            <InputGroupAddon align="inline-end">{sendCurrency}</InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="price-fee-percent">Plus a share of the amount</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="price-fee-percent" inputMode="decimal" value={draft.feePercent} className="tabular-nums" onChange={(event) => setDraft({ ...draft, feePercent: event.target.value })} />
            <InputGroupAddon align="inline-end">%</InputGroupAddon>
          </InputGroup>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Starts</Label>
        <Segmented label="Starts" value={draft.startMode} options={START_MODES} onChange={(startMode) => setDraft({ ...draft, startMode })} />
      </div>
      {draft.startMode === "LATER" && <DateTimeField id="price-starts" label="Starts on" value={draft.startsAt} onChange={(startsAt) => setDraft({ ...draft, startsAt })} />}
      <DateTimeField id="price-ends" label="Ends on" value={draft.endsAt} onChange={(endsAt) => setDraft({ ...draft, endsAt })} />
      <p className="text-xs text-muted-foreground">Times are UTC, the same as The Gambia.</p>
    </div>
  );
}

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { QUOTE_TTL_OPTIONS } from "@/features/corridor/corridor.labels";

export interface CorridorDraft {
  min: string;
  max: string;
  ttl: string;
  quotingEnabled: boolean;
}

interface CorridorSettingsProps {
  draft: CorridorDraft;
  currency: string;
  canEdit: boolean;
  /** Shown under the limits when min and max don't fit together. */
  limitError: string | null;
  hasRouteOn: boolean;
  onChange: (draft: CorridorDraft) => void;
}

export function CorridorSettings({ draft, currency, canEdit, limitError, hasRouteOn, onChange }: CorridorSettingsProps) {
  return (
    <div className="flex flex-col gap-5">
      <label className="flex items-start justify-between gap-4 rounded-xl border px-4 py-3">
        <span className="leading-tight">
          <span className="block text-sm font-medium">Quote this corridor</span>
          <span className="mt-1 block text-xs text-muted-foreground">Customers get a quote once this is on, a price is active and a route is on.</span>
          {draft.quotingEnabled && !hasRouteOn && (
            <span className="mt-2 block text-xs text-warning-foreground">No route is on yet, so no transfer can be carried.</span>
          )}
        </span>
        <Switch checked={draft.quotingEnabled} disabled={!canEdit} onCheckedChange={(checked) => onChange({ ...draft, quotingEnabled: checked })} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="corridor-min">Smallest transfer</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="corridor-min" inputMode="decimal" disabled={!canEdit} value={draft.min} className="tabular-nums" onChange={(event) => onChange({ ...draft, min: event.target.value })} />
            <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="corridor-max">Largest transfer</Label>
          <InputGroup className="h-9">
            <InputGroupInput id="corridor-max" inputMode="decimal" disabled={!canEdit} value={draft.max} className="tabular-nums" onChange={(event) => onChange({ ...draft, max: event.target.value })} />
            <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
          </InputGroup>
        </div>
        {limitError && <p className="text-xs text-destructive sm:col-span-2">{limitError}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <Label id="corridor-ttl">A quote holds for</Label>
        <Select value={draft.ttl} items={QUOTE_TTL_OPTIONS} disabled={!canEdit} onValueChange={(next) => next && onChange({ ...draft, ttl: next })}>
          <SelectTrigger aria-labelledby="corridor-ttl" className="w-full sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Object.entries(QUOTE_TTL_OPTIONS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

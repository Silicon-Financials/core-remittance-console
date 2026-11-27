import { DatePicker } from "@/components/date-picker";
import { Segmented } from "@/components/overview/segmented";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SettlementPosition, SettlementSide } from "@/features/settlement/settlement.types";
import type { RecordPaymentForm } from "./use-record-payment";

const DIRECTIONS: { value: SettlementSide; label: string }[] = [
  { value: "RECEIVABLE", label: "Received from partner" },
  { value: "PAYABLE", label: "Paid to partner" },
];

interface PaymentFieldsProps {
  form: RecordPaymentForm;
  positions: SettlementPosition[];
}

/** What moved, as the statement shows it: who, which way, how much and under which reference. */
export function PaymentFields({ form, positions }: PaymentFieldsProps) {
  const partners = Object.fromEntries(positions.map((position) => [position.connection.id, position.connection.label]));
  const currencies = [...new Set(positions.filter((position) => position.connection.id === form.connectionId).map((position) => position.currency))];
  const currencyItems = Object.fromEntries(currencies.map((currency) => [currency, currency]));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
        <div className="flex flex-col gap-2">
          <Label id="settle-partner">Partner</Label>
          <Select value={form.connectionId} items={partners} onValueChange={(next) => next && form.setPartner(next)}>
            <SelectTrigger aria-labelledby="settle-partner" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(partners).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label id="settle-currency">Currency</Label>
          <Select value={form.currency} items={currencyItems} onValueChange={(next) => next && form.setCurrency(next)}>
            <SelectTrigger aria-labelledby="settle-currency" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {currencies.map((currency) => <SelectItem key={currency} value={currency}>{currency}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label>Direction</Label>
        <Segmented label="Direction" value={form.side} options={DIRECTIONS} onChange={form.setSide} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="settle-amount">Amount</Label>
          <InputGroup className="h-9">
            <InputGroupInput
              id="settle-amount"
              inputMode="decimal"
              placeholder="0.00"
              value={form.amount}
              aria-invalid={form.isAmountInvalid}
              className="tabular-nums"
              onChange={(event) => form.setAmount(event.target.value)}
            />
            <InputGroupAddon align="inline-end">{form.currency}</InputGroupAddon>
          </InputGroup>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="settle-date">Value date</Label>
          <DatePicker id="settle-date" value={form.valueDate} onChange={form.setValueDate} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="settle-reference">Statement reference</Label>
        <Input
          id="settle-reference"
          className="h-9 font-mono placeholder:font-sans"
          placeholder="As printed on the bank or partner statement"
          value={form.reference}
          onChange={(event) => form.setReference(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">A reference already recorded for this partner is refused, so nothing is counted twice.</p>
      </div>
    </div>
  );
}

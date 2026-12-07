import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";

interface LimitFieldsProps {
  /** Keeps the input ids apart when two forms are on the page. */
  idPrefix: string;
  /** The currency the customer sends; limits are always in it. */
  currency: string;
  min: string;
  max: string;
  isDisabled?: boolean;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
}

/** The smallest and largest single transfer a corridor takes. */
export function LimitFields({ idPrefix, currency, min, max, isDisabled = false, onMinChange, onMaxChange }: LimitFieldsProps) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-min`}>Smallest transfer</Label>
        <InputGroup className="h-9">
          <InputGroupInput id={`${idPrefix}-min`} inputMode="decimal" placeholder="10" disabled={isDisabled} value={min} className="tabular-nums" onChange={(event) => onMinChange(event.target.value)} />
          <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
        </InputGroup>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-max`}>Largest transfer</Label>
        <InputGroup className="h-9">
          <InputGroupInput id={`${idPrefix}-max`} inputMode="decimal" placeholder="5000" disabled={isDisabled} value={max} className="tabular-nums" onChange={(event) => onMaxChange(event.target.value)} />
          <InputGroupAddon align="inline-end">{currency}</InputGroupAddon>
        </InputGroup>
      </div>
    </>
  );
}

import { cn } from "cn";
import { SearchIcon } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

interface SearchInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SearchInput({ label, value, onChange, className }: SearchInputProps) {
  return (
    <InputGroup className={cn("h-7 w-60 shrink-0", className)}>
      <InputGroupAddon><SearchIcon className="size-3.5" /></InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        className="text-[13px]"
        onChange={(event) => onChange(event.target.value)}
      />
    </InputGroup>
  );
}

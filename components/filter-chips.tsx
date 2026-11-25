"use client";

import { Button } from "@/components/ui/button";

interface FilterChipsProps<T extends string> {
  label: string;
  value: T | null;
  options: Record<T, { label: string; dot: string }>;
  onChange: (value: T | null) => void;
}

export function FilterChips<T extends string>({ label, value, options, onChange }: FilterChipsProps<T>) {
  const keys = Object.keys(options) as T[];

  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      <Button variant={value === null ? "secondary" : "ghost"} size="sm" aria-pressed={value === null} onClick={() => onChange(null)}>
        All
      </Button>
      {keys.map((key) => {
        const isSelected = value === key;
        return (
          <Button
            key={key}
            variant={isSelected ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={isSelected}
            className={isSelected ? "" : "text-muted-foreground"}
            onClick={() => onChange(isSelected ? null : key)}
          >
            <span className={`size-1.5 rounded-full ${options[key].dot}`} />
            {options[key].label}
          </Button>
        );
      })}
    </div>
  );
}

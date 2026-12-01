"use client";

import { Button } from "@/components/ui/button";

interface FilterChipsProps<T extends string> {
  label: string;
  value: T | null;
  /** Partial, so a page can offer only the options its data has. */
  options: Partial<Record<T, { label: string; dot: string }>>;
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
        const option = options[key];
        if (!option) return null;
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
            <span className={`size-1.5 rounded-full ${option.dot}`} />
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

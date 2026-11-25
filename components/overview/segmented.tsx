"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as T)}>
      <TabsList aria-label={label} className="rounded-full border dark:bg-background">
        {options.map((option) => (
          <TabsTrigger key={option.value} value={option.value} className="rounded-full px-3 text-xs">{option.label}</TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

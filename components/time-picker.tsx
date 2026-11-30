"use client";

import { useState } from "react";
import { ClockIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";

const HOURS = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, minute) => String(minute).padStart(2, "0"));

// Keeps the chosen hour or minute in view when the popover opens.
const scrollIntoView = (node: HTMLButtonElement | null) => node?.scrollIntoView({ block: "center" });

interface TimeColumnProps {
  label: string;
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}

function TimeColumn({ label, options, selected, onSelect }: TimeColumnProps) {
  return (
    <ScrollArea className="h-56 w-14">
      <div role="listbox" aria-label={label} className="flex flex-col gap-0.5 p-1">
        {options.map((option) => {
          const isSelected = option === selected;
          return (
            <Button
              key={option}
              ref={isSelected ? scrollIntoView : undefined}
              role="option"
              aria-selected={isSelected}
              variant={isSelected ? "default" : "ghost"}
              size="sm"
              className="w-full shrink-0 tabular-nums"
              onClick={() => onSelect(option)}
            >
              {option}
            </Button>
          );
        })}
      </div>
    </ScrollArea>
  );
}

interface TimePickerProps {
  /** Accessible name, since the trigger shows only the time. */
  label: string;
  /** A time of day as "HH:mm". */
  value: string;
  onChange: (value: string) => void;
}

/** The DatePicker's partner: a button that opens hour and minute columns in a popover. */
export function TimePicker({ label, value, onChange }: TimePickerProps) {
  const [isOpen, setOpen] = useState(false);
  const [hour = "00", minute = "00"] = value.split(":");

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" aria-label={`${label}: ${value}`} className="h-9 w-full justify-start font-normal tabular-nums" />}>
        <ClockIcon className="text-muted-foreground" />
        {value}
      </PopoverTrigger>
      <PopoverContent className="w-auto flex-row gap-0 divide-x overflow-hidden p-0" align="end">
        <TimeColumn label="Hour" options={HOURS} selected={hour} onSelect={(next) => onChange(`${next}:${minute}`)} />
        <TimeColumn label="Minute" options={MINUTES} selected={minute} onSelect={(next) => onChange(`${hour}:${next}`)} />
      </PopoverContent>
    </Popover>
  );
}

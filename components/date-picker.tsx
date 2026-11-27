"use client";

import { useState } from "react";
import { format, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const VALUE_FORMAT = "yyyy-MM-dd";

interface DatePickerProps {
  id?: string;
  /** A calendar date as "YYYY-MM-DD", the shape the API takes. */
  value: string;
  onChange: (value: string) => void;
}

/** shadcn's date picker: a button that opens a calendar in a popover. */
export function DatePicker({ id, value, onChange }: DatePickerProps) {
  const [isOpen, setOpen] = useState(false);
  const selected = value ? parse(value, VALUE_FORMAT, new Date()) : undefined;

  const select = (date: Date | undefined) => {
    if (!date) return;
    onChange(format(date, VALUE_FORMAT));
    setOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button id={id} variant="outline" className="h-9 w-full justify-start font-normal" />}>
        <CalendarIcon className="text-muted-foreground" />
        {selected ? format(selected, "d MMM yyyy") : <span className="text-muted-foreground">Pick a date</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={selected} defaultMonth={selected} onSelect={select} />
      </PopoverContent>
    </Popover>
  );
}

"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

interface PasswordInputProps {
  id: string;
  value: string;
  autoComplete: "current-password" | "new-password";
  onChange: (value: string) => void;
}

export function PasswordInput({ id, value, autoComplete, onChange }: PasswordInputProps) {
  const [isShown, setShown] = useState(false);

  return (
    <InputGroup className="h-10">
      <InputGroupInput id={id} type={isShown ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label={isShown ? "Hide password" : "Show password"} onClick={() => setShown(!isShown)}>
          {isShown ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

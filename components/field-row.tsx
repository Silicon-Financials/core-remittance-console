import type { ReactNode } from "react";

interface FieldRowProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  /** Replaces the hint in red; validation only. */
  error?: string | null;
  className?: string;
  children: ReactNode;
}

export function FieldRow({ label, htmlFor, hint, error, className = "", children }: FieldRowProps) {
  const message = error ?? hint;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="text-xs font-medium text-foreground/80">{label}</label>
      {children}
      {message && <p className={`text-xs leading-relaxed ${error ? "text-destructive" : "text-muted-foreground"}`}>{message}</p>}
    </div>
  );
}

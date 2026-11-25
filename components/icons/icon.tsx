import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface IconProps {
  className?: string;
}

export type IconComponent = (props: IconProps) => ReactNode;

export function Icon({ children, className }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4.5 shrink-0", className)}
    >
      {children}
    </svg>
  );
}

/** Spread on the shape that carries the soft second tone. */
export const TONE = { fill: "currentColor", fillOpacity: 0.25 } as const;

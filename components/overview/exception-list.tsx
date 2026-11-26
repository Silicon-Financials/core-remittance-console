import Link from "next/link";

import { Card } from "@/components/ui/card";
import type { OverviewException } from "@/features/overview/overview.types";

export function ExceptionList({ exceptions }: { exceptions: OverviewException[] }) {
  return (
    <Card className="gap-2 px-5 py-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">Exceptions</h2>
        <span className="text-xs text-muted-foreground">Open now</span>
      </div>
      <ul>
        {exceptions.map((exception) => (
          <li key={exception.text} className="flex items-center gap-2.5 border-t py-3 text-[13px]">
            <span className="shrink-0 rounded-md border px-1.5 text-[10px] leading-[18px] tracking-wide">{exception.tag}</span>
            {exception.href ? (
              <Link href={exception.href} className="min-w-0 truncate underline-offset-4 hover:underline" title={exception.text}>{exception.text}</Link>
            ) : (
              <span className="min-w-0 truncate" title={exception.text}>{exception.text}</span>
            )}
            <span className="ms-auto shrink-0 text-xs text-muted-foreground tabular-nums">{exception.age}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

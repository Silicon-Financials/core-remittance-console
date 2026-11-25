import type { ReactNode } from "react";

import type { IconComponent } from "@/components/icons/icon";
import { cn } from "@/lib/utils";

interface PanelCardProps {
  title: string;
  icon: IconComponent;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function PanelCard({ title, icon: Icon, children, className, bodyClassName }: PanelCardProps) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-1.5 rounded-xl border border-border/60 bg-muted/50 p-1.5", className)}>
      <div className="flex min-h-7 items-center justify-between gap-2 px-2">
        <h2 className="truncate text-[13px] text-foreground/75">{title}</h2>
        <Icon className="size-4.5 text-muted-foreground" />
      </div>
      <div className={cn("min-w-0 flex-1 rounded-[10px] border border-border/60 bg-card p-3 dark:bg-background", bodyClassName)}>{children}</div>
    </section>
  );
}

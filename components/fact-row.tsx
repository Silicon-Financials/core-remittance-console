import type { ReactNode } from "react";

import type { IconComponent } from "@/components/icons/icon";

export function FactRow({ icon: Icon, label, children }: { icon: IconComponent; label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-9 grid-cols-[132px_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[190px_minmax(0,1fr)]">
      <dt className="flex items-center gap-2.5 text-muted-foreground"><Icon />{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

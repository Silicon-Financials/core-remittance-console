import type { ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  description: string;
  children: ReactNode;
  /** Actions for the section, kept at its bottom right. */
  footer?: ReactNode;
}

/** Description on the left, controls on the right, as Transmit does it; the page's container decides when they sit side by side. */
export function SettingsSection({ title, description, children, footer }: SettingsSectionProps) {
  return (
    <section className="grid gap-4 border-t border-border/60 pt-5 @3xl/main:grid-cols-[minmax(0,240px)_minmax(0,1fr)] @3xl/main:gap-8">
      <div>
        <h2 className="text-[15px] font-medium">{title}</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {children}
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-3">{footer}</div>}
      </div>
    </section>
  );
}

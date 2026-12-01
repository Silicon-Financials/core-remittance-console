import type { ReactNode } from "react";

interface AuthTicketProps {
  /** The mono line above the title, like the header of a receipt: what this page is for. */
  meta: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Secondary links, under a dashed rule at the end of the form. */
  stub?: ReactNode;
}

/** The form column of every auth screen: no card, just type and fields on the page. */
export function AuthTicket({ meta, title, description, children, stub }: AuthTicketProps) {
  return (
    <section>
      <p className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{meta}</p>
      <h1 className="mt-4 text-[28px] leading-tight font-semibold tracking-tight">{title}</h1>
      {description && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>}
      <div className="mt-8">{children}</div>
      {stub && <div className="mt-8 border-t border-dashed pt-5 text-[13px] text-muted-foreground">{stub}</div>}
    </section>
  );
}

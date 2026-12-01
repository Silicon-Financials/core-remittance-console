import Link from "next/link";

import { CorridorShowcase } from "@/components/auth/corridor-showcase";

// Outside the console. Form on the left; on wide screens a light, brand-tinted panel on the right
// over a faint dot grid, inset like the console's own frame.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 sm:px-10">
        <header className="flex items-center justify-between py-7">
          <Link href="/sign-in" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            <span className="flex size-6 items-center justify-center rounded-md bg-primary text-[12px] font-bold text-primary-foreground">G</span>
            <span className="text-[15px] font-semibold tracking-tight">Gomindz</span>
          </Link>
          <span className="text-[13px] text-muted-foreground">Bureau console</span>
        </header>
        <main className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">{children}</main>
        <footer className="py-7 text-xs text-muted-foreground">© 2026 Gomindz · Banjul, The Gambia</footer>
      </div>
      <aside className="m-3 hidden overflow-hidden rounded-2xl border border-primary/10 bg-primary/[0.05] lg:flex">
        <CorridorShowcase />
      </aside>
    </div>
  );
}

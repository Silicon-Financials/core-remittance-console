import Link from "next/link";

import { ReceiptShowcase } from "@/components/auth/receipt-showcase";

// Outside the console. Form on the left; on wide screens a dark panel on the right, inset like the
// console's own frame, showing the receipt a transfer ends in.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 sm:px-10">
        <header className="flex items-center justify-between py-7">
          <Link href="/sign-in" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
            <span className="flex size-6 items-center justify-center rounded-md bg-foreground text-[12px] font-bold text-background">G</span>
            <span className="text-[15px] font-semibold tracking-tight">Gomindz</span>
          </Link>
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Console</span>
        </header>
        <main className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">{children}</main>
        <footer className="py-7 text-xs text-muted-foreground">© 2026 Gomindz · Banjul, The Gambia</footer>
      </div>
      {/* Lifts off a dark page too: a shade lighter, with a hairline border, so it stays a panel. */}
      <aside className="m-3 hidden items-center justify-center overflow-hidden rounded-2xl bg-[#101113] lg:flex dark:border dark:border-white/10 dark:bg-[#17181b]">
        <ReceiptShowcase />
      </aside>
    </div>
  );
}

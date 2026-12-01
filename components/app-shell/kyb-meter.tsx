import Link from "next/link";

// Backend missingRequirements(): four details, two documents, and a TIN number or certificate.
const KYB_REQUIREMENTS = 7;

export function KybMeter({ completed }: { completed: number }) {
  return (
    <Link
      href="/verification"
      className="flex items-center gap-2 rounded-lg border px-2.5 py-2.5 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50 group-data-[collapsible=icon]:hidden"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
      <span className="text-xs text-muted-foreground">Verification</span>
      <span className="ms-auto text-xs font-medium tabular-nums">
        {completed} of {KYB_REQUIREMENTS}
      </span>
    </Link>
  );
}

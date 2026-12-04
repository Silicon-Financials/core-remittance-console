"use client";

import Link from "next/link";

import { useKyb } from "@/features/kyb/kyb.hooks";
import { KYB_STATUS } from "@/features/kyb/kyb.labels";
import { kybRequirements } from "@/features/kyb/kyb.rules";

/** The bureau admin's nudge to finish verification; gone once the bureau is approved. */
export function KybMeter() {
  const { data: kyb } = useKyb();
  if (!kyb || kyb.status === "APPROVED") return null;

  const requirements = kybRequirements(kyb.missing);
  const doneCount = requirements.filter((requirement) => requirement.isMet).length;

  // A count only says something before the first send; after that the review state is the news.
  let progress = KYB_STATUS[kyb.status].label;
  if (kyb.status === "NOT_STARTED") progress = `${doneCount} of ${requirements.length}`;

  return (
    <Link
      href="/verification"
      className="flex items-center gap-2 rounded-lg border px-2.5 py-2.5 outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring/50 group-data-[collapsible=icon]:hidden"
    >
      <span className="size-1.5 shrink-0 rounded-full bg-amber-500" />
      <span className="text-xs text-muted-foreground">Verification</span>
      <span className="ms-auto text-xs font-medium tabular-nums">{progress}</span>
    </Link>
  );
}

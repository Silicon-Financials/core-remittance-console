import type { PartnerConnection } from "@/features/partner/partner.types";
import { initialsOf } from "@/lib/initials";

export function PartnerMark({ partner, className = "size-10" }: { partner: PartnerConnection; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary ${className}`}>
      {initialsOf(partner.label)}
    </span>
  );
}

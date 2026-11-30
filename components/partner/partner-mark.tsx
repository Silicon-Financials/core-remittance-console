import { PARTNER_ROLE } from "@/features/partner/partner.labels";
import type { PartnerConnection } from "@/features/partner/partner.types";
import { initialsOf } from "@/lib/initials";

/** A partner's initials, tinted by what it does, so collectors and payers read apart at a glance. */
export function PartnerMark({ partner, className = "size-10" }: { partner: PartnerConnection; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${PARTNER_ROLE[partner.roles[0]].tile} ${className}`}>
      {initialsOf(partner.label)}
    </span>
  );
}

import { CheckIcon, XIcon } from "lucide-react";

import { kycRequirements } from "@/features/kyc/kyc.rules";

/** Built from the API's missing list, so it can never disagree with what the customer was allowed to submit. */
export function KycChecklist({ missing }: { missing: string[] }) {
  const requirements = kycRequirements(missing);
  const metCount = requirements.filter((requirement) => requirement.isMet).length;

  return (
    <section className="overflow-hidden rounded-xl border">
      <div className="flex items-center justify-between bg-muted/50 px-4 py-2.5">
        <h3 className="text-sm font-medium">Requirements</h3>
        <span className="text-xs text-muted-foreground tabular-nums">{metCount} of {requirements.length}</span>
      </div>
      <ul>
        {requirements.map((requirement) => (
          <li key={requirement.label} className="flex items-center gap-3 border-t px-4 py-2.5 text-[13px]">
            {requirement.isMet ? (
              <span className="flex size-[18px] items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckIcon className="size-3" strokeWidth={3} />
              </span>
            ) : (
              <span className="flex size-[18px] items-center justify-center rounded-full bg-red-500 text-white">
                <XIcon className="size-3" strokeWidth={3} />
              </span>
            )}
            <span className={requirement.isMet ? "text-muted-foreground" : "font-medium"}>{requirement.label}</span>
            {!requirement.isMet && <span className="ms-auto text-xs text-critical-foreground">Missing</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

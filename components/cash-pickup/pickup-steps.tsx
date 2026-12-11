import { CheckIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

const STEPS = [
  { title: "Check photo ID", detail: "Look up the reference the beneficiary gives you, then check their photo ID." },
  { title: "Claim the pickup", detail: "Claiming reserves it for you before any cash leaves the till." },
  { title: "Hand over the cash", detail: "Only once the claim shows as yours. Count it with the beneficiary." },
  { title: "Confirm payment", detail: "Records the transfer as paid." },
];

/** `current` is the index of the step in progress; 4 means all are done. */
export function PickupSteps({ current }: { current: number }) {
  return (
    <Card className="gap-0 bg-muted/40 py-0">
      <h2 className="px-5 py-3.5 text-base font-medium">Paying out cash</h2>
      <ol className="flex-1 rounded-t-xl border-t bg-card">
        {STEPS.map((step, index) => {
          const isDone = index < current;
          // Handing over and confirming happen at one desk, so both are shown once the claim is yours.
          const isCurrent = index === current || (current === 2 && index === 3);
          return (
            <li key={step.title} aria-current={isCurrent ? "step" : undefined} className="flex items-start gap-3 border-b px-5 py-4 last:border-b-0">
              {isDone ? (
                <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <CheckIcon className="size-3" strokeWidth={3} />
                </span>
              ) : (
                <span className={`size-[18px] shrink-0 rounded-full border-2 border-dashed ${isCurrent ? "border-amber-500" : "border-muted-foreground/50"}`} />
              )}
              <div className="text-[13px] leading-snug">
                <p className={isDone ? "text-muted-foreground" : "font-medium"}>{step.title}</p>
                {isCurrent && <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

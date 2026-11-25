import { CheckIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

const STEPS = [
  { title: "Find the transfer", detail: "Type the reference the beneficiary gives you." },
  { title: "Check photo ID and claim", detail: "Claiming records the payout before cash leaves the till." },
  { title: "Confirm cash handed over", detail: "Only after the beneficiary has the money." },
];

/** `current` is the index of the step in progress; 3 means all are done. */
export function PickupSteps({ current }: { current: number }) {
  return (
    <Card className="gap-0 bg-muted/40 py-0">
      <h2 className="px-5 py-3.5 text-base font-medium">Paying out cash</h2>
      <ol className="flex-1 rounded-t-xl border-t bg-card">
        {STEPS.map((step, index) => {
          const isDone = index < current;
          const isCurrent = index === current;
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

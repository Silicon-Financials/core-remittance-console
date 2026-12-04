import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KYB_STATUS } from "@/features/kyb/kyb.labels";
import { canSubmit, isEditable, kybRequirements } from "@/features/kyb/kyb.rules";
import type { BureauKyb } from "@/features/kyb/kyb.types";

interface ProgressPanelProps {
  file: BureauKyb;
  isSubmitting: boolean;
  onSubmit: () => void;
}

/** What's done and what's left, one segment per requirement, with the send button at the end. */
export function ProgressPanel({ file, isSubmitting, onSubmit }: ProgressPanelProps) {
  const requirements = kybRequirements(file.missing);
  const doneCount = requirements.filter((requirement) => requirement.isMet).length;
  const isReady = canSubmit(file);

  return (
    <Card className="gap-0 px-5 py-4 lg:sticky lg:top-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-medium">Your progress</h2>
        <span className="text-xs text-muted-foreground">{KYB_STATUS[file.status].label}</span>
      </div>
      <p className="mt-1 text-2xl font-medium tabular-nums">{doneCount} <span className="text-sm font-normal text-muted-foreground">of {requirements.length} done</span></p>
      <div className="mt-3 flex gap-1" aria-hidden>
        {requirements.map((requirement) => (
          <span key={requirement.anchor} className={`h-1.5 flex-1 rounded-full ${requirement.isMet ? "bg-emerald-500" : "bg-muted"}`} />
        ))}
      </div>

      <ul className="mt-4 flex flex-col">
        {requirements.map((requirement) => (
          <li key={requirement.anchor}>
            <a href={`#${requirement.anchor}`} className="flex items-center gap-3 rounded-lg px-1.5 py-1.5 text-[13px] outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50">
              {requirement.isMet && (
                <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><CheckIcon className="size-3" strokeWidth={3} /></span>
              )}
              {!requirement.isMet && <span className="size-[18px] shrink-0 rounded-full border-2 border-dashed border-muted-foreground/40" />}
              <span className={requirement.isMet ? "text-muted-foreground" : "font-medium"}>{requirement.label}</span>
            </a>
          </li>
        ))}
      </ul>

      {isEditable(file.status) && (
        <div className="mt-4 border-t pt-4">
          <Button className="w-full" disabled={!isReady || isSubmitting} onClick={onSubmit}>{isSubmitting ? "Sending…" : "Send for review"}</Button>
          {!isReady && <p className="mt-2 text-center text-xs text-muted-foreground">Finish every item to send it.</p>}
        </div>
      )}
    </Card>
  );
}

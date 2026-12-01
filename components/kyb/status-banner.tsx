import { Button } from "@/components/ui/button";
import { KYB_STATUS } from "@/features/kyb/kyb.labels";
import type { KybFile } from "@/features/kyb/kyb.types";
import { formatDay } from "@/lib/date";

interface StatusBannerProps {
  file: KybFile;
  onContact: () => void;
}

/** Where the verification stands, in one sentence, and what to do about it. */
export function StatusBanner({ file, onContact }: StatusBannerProps) {
  const status = KYB_STATUS[file.status];

  return (
    <section className={`rounded-2xl border px-5 py-4 ${status.tone}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-medium">{status.title}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">{status.detail}</p>
        </div>
        {file.status === "REJECTED" && <Button variant="outline" onClick={onContact}>Contact Gomindz</Button>}
      </div>
      {file.bureauMessage && (
        <blockquote className="mt-3 border-s-2 border-foreground/20 ps-3 text-[13px] leading-relaxed">
          {file.bureauMessage}
          {file.reviewedAt && <span className="mt-1 block text-xs text-muted-foreground">From the Gomindz reviewer, {formatDay(file.reviewedAt)}</span>}
        </blockquote>
      )}
      {file.status === "PENDING_REVIEW" && file.submittedAt && (
        <p className="mt-2 text-xs text-muted-foreground">Sent {formatDay(file.submittedAt)}</p>
      )}
    </section>
  );
}

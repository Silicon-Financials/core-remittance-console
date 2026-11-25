import type { ReactNode } from "react";
import { CopyIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/lib/toast";

interface RecordDialogProps {
  title: string;
  reference: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: ReactNode;
  /** Shown only when an action is allowed. */
  footer?: ReactNode;
}

export function RecordDialog({ title, reference, isOpen, onOpenChange, children, footer }: RecordDialogProps) {
  const copyReference = async () => {
    await navigator.clipboard.writeText(reference);
    toast.success("Reference copied");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[min(760px,calc(100svh-2rem))] flex-col gap-0 overflow-hidden p-0 after:pointer-events-none after:absolute after:inset-0 after:bg-black/50 after:opacity-0 after:transition-opacity data-nested-dialog-open:after:opacity-100 sm:max-w-[560px]"
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b px-3">
          <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}><XIcon /></DialogClose>
          <Button variant="ghost" size="icon-sm" aria-label="Copy reference" className="text-muted-foreground" onClick={copyReference}>
            <CopyIcon />
          </Button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto mask-b-from-[calc(100%-2rem)] pb-8">
          <DialogTitle className="px-5 pt-5 text-xl leading-tight font-medium">{title}</DialogTitle>
          {children}
        </div>
        {footer && <div className="flex shrink-0 justify-end gap-2 border-t px-4 py-3">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}

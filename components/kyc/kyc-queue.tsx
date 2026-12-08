import { PanelEmpty } from "@/components/panel-empty";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { KycQueueItem } from "@/features/kyc/kyc.types";
import { formatAge } from "@/lib/date";
import { initialsOf } from "@/lib/initials";

interface KycQueueProps {
  items: KycQueueItem[];
  selectedId: string | null;
  /** When the page opened, for "submitted 3h ago". */
  now: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onSelect: (item: KycQueueItem) => void;
}

export function KycQueue({ items, selectedId, now, hasMore, isLoadingMore, onLoadMore, onSelect }: KycQueueProps) {
  return (
    <div className="flex min-h-0 flex-col border-b @4xl/desk:border-e @4xl/desk:border-b-0">
      <ul aria-label="Submissions, oldest first" className="no-scrollbar max-h-80 overflow-y-auto p-1.5 @4xl/desk:max-h-none @4xl/desk:flex-1">
        {items.length === 0 && <li><PanelEmpty title="Nothing here" detail="No submissions in this tab." /></li>}
        {items.map((item) => {
          const isSelected = item.customerId === selectedId;
          const name = item.legalName ?? "No name given";
          return (
            <li key={item.customerId}>
              <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(item)}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring aria-current:bg-muted"
              >
                <Avatar className="size-8"><AvatarFallback className="text-xs font-medium">{initialsOf(name)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[13px] font-medium">{name}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">Submitted {formatAge(item.submittedAt, now)} ago</span>
                </span>
              </button>
            </li>
          );
        })}
        {hasMore && (
          <li className="flex justify-center py-2">
            <Button variant="ghost" size="sm" disabled={isLoadingMore} onClick={onLoadMore}>{isLoadingMore ? "Loading…" : "Load more"}</Button>
          </li>
        )}
      </ul>
    </div>
  );
}

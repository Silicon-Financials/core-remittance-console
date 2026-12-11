import { Button } from "@/components/ui/button";

interface LoadMoreProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

/** The footer of a cursor-paged list; nothing once the last page is in. */
export function LoadMore({ hasNextPage, isFetchingNextPage, onLoadMore }: LoadMoreProps) {
  if (!hasNextPage) return null;
  return (
    <div className="flex justify-center border-t py-3">
      <Button variant="ghost" size="sm" disabled={isFetchingNextPage} onClick={onLoadMore}>{isFetchingNextPage ? "Loading…" : "Load more"}</Button>
    </div>
  );
}

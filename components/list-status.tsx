import { PanelEmpty } from "@/components/panel-empty";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface ListStatusProps {
  isPending: boolean;
  isError: boolean;
  /** What failed to load, e.g. "your staff". */
  what: string;
  onRetry: () => void;
}

/** The first-load and failed-load states of a list; renders nothing once there are rows to show. */
export function ListStatus({ isPending, isError, what, onRetry }: ListStatusProps) {
  if (isPending) return <Skeleton className="m-4 h-56 rounded-xl" />;
  if (!isError) return null;

  return (
    <div className="flex flex-col items-center pb-6">
      <PanelEmpty title={`We couldn’t load ${what}`} detail="Check your connection and try again." />
      <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>
    </div>
  );
}

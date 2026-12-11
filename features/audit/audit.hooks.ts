import { useInfiniteQuery } from "@tanstack/react-query";

import { axiosInstance } from "@/lib/axios";
import type { AuditFilters, AuditPage } from "./audit.types";

const PAGE_SIZE = 20;

/**
 * Newest first, from one feed's path: the bureau's own or the platform's. The path carries the bureau,
 * so it scopes the cache too. Every filter is applied by the API before the cursor, so Load more keeps them.
 */
export const useAuditEvents = (path: string, { actor, bureau, actions }: AuditFilters) =>
  useInfiniteQuery({
    queryKey: ["audit-events", path, { actor, bureau, actions }],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: PAGE_SIZE };
      if (actor) params.actor = actor;
      if (bureau) params.bureau = bureau;
      // An empty string is sent on purpose: no action qualifies, so the API returns nothing.
      if (actions !== null) params.actions = actions.join(",");
      if (pageParam) params.cursor = pageParam;
      return axiosInstance.get<AuditPage>(path, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === path ? previous : undefined),
  });

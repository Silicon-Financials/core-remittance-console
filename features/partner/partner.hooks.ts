import { useInfiniteQuery } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import type { PartnerOptionsPage } from "./partner.types";

const PARTNER_OPTIONS_PAGE_SIZE = 100;

/** The partners a route can use, a page at a time. The API leaves out paused ones and any the console cannot use. */
export const usePartnerOptions = () => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["partner-connections", tenantId, "options"],
    queryFn: ({ pageParam }) =>
      axiosInstance
        .get<PartnerOptionsPage>(`/ops/tenants/${tenantId}/partner-connections`, {
          params: { status: "ACTIVE", page: pageParam, limit: PARTNER_OPTIONS_PAGE_SIZE },
        })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined),
  });
};

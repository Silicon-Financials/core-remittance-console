import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { NewPriceInput, PriceBoardPage, PriceBoardParams, PriceBoardRow, PriceHistoryPage } from "./pricing.types";

const PRICE_HISTORY_PAGE_SIZE = 20;

export const usePriceBoard = ({ page, limit }: PriceBoardParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["price-board", tenantId, { page, limit }],
    queryFn: () => axiosInstance.get<PriceBoardPage>(`/ops/tenants/${tenantId}/prices/board`, { params: { page, limit } }).then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's prices.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** Every version published for one route, newest start first, a page at a time. */
export const usePriceHistory = (route: PriceBoardRow) => {
  const { tenantId } = useBureau();
  const corridorId = route.corridor.id;
  const { fundingMethod, payoutMethod } = route;

  return useInfiniteQuery({
    queryKey: ["price-history", tenantId, corridorId, fundingMethod, payoutMethod],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { fundingMethod, payoutMethod, limit: PRICE_HISTORY_PAGE_SIZE };
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<PriceHistoryPage>(`/ops/tenants/${tenantId}/corridors/${corridorId}/prices`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
  });
};

export const usePublishPrice = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ corridorId, input }: { corridorId: string; input: NewPriceInput }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/corridors/${corridorId}/prices`, input),
    // Returning the refetch keeps the dialog pending until the board shows the new price.
    onSuccess: (_result, { input }) => {
      toast.success(input.validFrom === undefined ? "Price published" : "Price scheduled");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["price-board", tenantId] }),
        queryClient.invalidateQueries({ queryKey: ["price-history", tenantId] }),
      ]);
    },
  });
};

export const useWithdrawPrice = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ priceId, reason }: { priceId: string; reason: string }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/prices/${priceId}/withdraw`, { reason }),
    onSuccess: () => {
      toast.success("Price withdrawn");
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ["price-board", tenantId] }),
        queryClient.invalidateQueries({ queryKey: ["price-history", tenantId] }),
      ]);
    },
  });
};

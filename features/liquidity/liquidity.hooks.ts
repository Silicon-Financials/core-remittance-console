import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { LiquidityAccountsPage, LiquiditySnapshotsPage, NewLiquidityAccount } from "./liquidity.types";

// The API's cap: one page draws the chart, older pages load on request.
const SNAPSHOT_PAGE_SIZE = 100;

// The API holds every liquidity read and write to the bureau and the console's environment.

export const useLiquidityAccounts = ({ page, limit }: { page: number; limit: number }) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["liquidity-accounts", tenantId, { page, limit }],
    queryFn: () =>
      axiosInstance
        .get<LiquidityAccountsPage>(`/ops/tenants/${tenantId}/liquidity-accounts`, { params: { page, limit } })
        .then((r) => r.data),
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const useLiquiditySnapshots = (accountId: string) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["liquidity-snapshots", tenantId, accountId],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: SNAPSHOT_PAGE_SIZE };
      if (pageParam) params.cursor = pageParam;
      return axiosInstance
        .get<LiquiditySnapshotsPage>(`/ops/tenants/${tenantId}/liquidity-accounts/${accountId}/snapshots`, { params })
        .then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    enabled: !!accountId,
  });
};

export const useCreateLiquidityAccount = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (input: NewLiquidityAccount) => axiosInstance.post(`/ops/tenants/${tenantId}/liquidity-accounts`, input),
    onSuccess: () => {
      toast.success("Balance account added");
      return queryClient.invalidateQueries({ queryKey: ["liquidity-accounts", tenantId] });
    },
  });
};

export const useUpdateBuffer = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ accountId, bufferMinor, reason }: { accountId: string; bufferMinor: string; reason: string }) =>
      axiosInstance.patch(`/ops/tenants/${tenantId}/liquidity-accounts/${accountId}`, { bufferMinor, reason }),
    onSuccess: () => {
      toast.success("Safety buffer saved");
      return queryClient.invalidateQueries({ queryKey: ["liquidity-accounts", tenantId] });
    },
  });
};

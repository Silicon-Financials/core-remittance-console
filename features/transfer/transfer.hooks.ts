import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { TransferAction } from "./transfer.actions";
import type { TransferDetail, TransfersPage, TransfersParams } from "./transfer.types";

export const useTransfers = ({ status, from, reference, customerId }: TransfersParams, pageSize: number) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["transfers", tenantId, { status, from, reference, customerId, pageSize }],
    queryFn: ({ pageParam }) => {
      // The API refuses an empty value, so only the filters in use are sent.
      const params: Record<string, string | number> = { limit: pageSize };
      if (status) params.status = status;
      if (from) params.from = from;
      if (reference) params.reference = reference;
      if (customerId) params.customerId = customerId;
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<TransfersPage>(`/ops/tenants/${tenantId}/transfers`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    // Keeps the last rows up while a new filter loads, but never another bureau's transfers.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** Fetched only while the transfer's record is open. */
export const useTransfer = (transferId: string, isEnabled: boolean) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["transfer", tenantId, transferId],
    queryFn: () => axiosInstance.get<{ data: TransferDetail }>(`/ops/tenants/${tenantId}/transfers/${transferId}`).then((r) => r.data.data),
    enabled: isEnabled,
  });
};

const ACTION_PATH: Record<TransferAction, string> = { cancel: "cancel", retry: "retry-payout" };
const ACTION_DONE: Record<TransferAction, string> = { cancel: "Transfer cancelled", retry: "Payout retry started" };

/** Cancel or retry the payout; both need the audit reason. A stale 409 toasts the API's message. */
export const useTransferAction = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ transferId, action, reason }: { transferId: string; action: TransferAction; reason: string }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/transfers/${transferId}/${ACTION_PATH[action]}`, { reason }),
    // Refreshes on failure too: a 409 means someone else moved the transfer first.
    onSettled: (_result, _error, { transferId }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transfers", tenantId] }),
        queryClient.invalidateQueries({ queryKey: ["transfer", tenantId, transferId] }),
      ]),
    onSuccess: (_result, { action }) => {
      toast.success(ACTION_DONE[action]);
    },
  });
};

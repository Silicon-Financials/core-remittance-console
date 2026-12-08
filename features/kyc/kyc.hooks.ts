import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { apiErrorMessage } from "@/lib/api-error";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { KycDecisionInput, KycFile, KycQueuePage, QueueStatus } from "./kyc.types";

const QUEUE_PAGE_SIZE = 20;
const CONFLICT = 409;

export const useKycQueue = (status: QueueStatus) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["kyc-queue", tenantId, status],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { status, limit: QUEUE_PAGE_SIZE };
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<KycQueuePage>(`/ops/tenants/${tenantId}/kyc`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
  });
};

export const useKycFile = (customerId: string | null) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["kyc-file", tenantId, customerId],
    queryFn: () => axiosInstance.get<{ data: KycFile }>(`/ops/tenants/${tenantId}/kyc/${customerId}`).then((r) => r.data.data),
    enabled: !!customerId,
  });
};

/**
 * A short-lived link to one document. Each call is audited by the API, so it runs only on a click,
 * and as a mutation: the link never enters the query cache. The caller resets it once used.
 */
export const useDocumentLink = () => {
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ customerId, documentId }: { customerId: string; documentId: string }) =>
      axiosInstance
        .get<{ data: { url: string; expiresInSeconds: number } }>(`/ops/tenants/${tenantId}/kyc/${customerId}/documents/${documentId}/url`)
        .then((r) => r.data.data),
    gcTime: 0,
  });
};

export const useDecideKyc = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["kyc-queue", tenantId] }),
      queryClient.invalidateQueries({ queryKey: ["kyc-file", tenantId] }),
    ]);

  return useMutation({
    mutationFn: ({ customerId, input }: { customerId: string; input: KycDecisionInput }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/kyc/${customerId}/decision`, input),
    onSuccess: (_result, { input }) => {
      if (input.decision === "APPROVED") toast.success("Customer approved");
      if (input.decision === "CHANGES_REQUESTED") toast.success("Changes requested");
      if (input.decision === "REJECTED") toast.success("Customer rejected");
      return refresh();
    },
    onError: (error) => {
      // Another reviewer decided first: show what the file is now, not what this reviewer saw.
      const isStale = isAxiosError(error) && error.response?.status === CONFLICT;
      if (isStale) {
        toast.error("Someone else has already decided this file.");
        return refresh();
      }
      toast.error(apiErrorMessage(error));
    },
  });
};

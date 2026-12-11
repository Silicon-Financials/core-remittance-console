import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { apiErrorMessage } from "@/lib/api-error";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { PickupIdType, PickupLookup, PickupOutcome, PickupsPage, PickupStatus } from "./cash-pickup.types";

const PAGE_SIZE = 20;
const NOT_FOUND = 404;

/** A teller's list is held to their branch by the API; branchId only narrows it for admin and finance. */
export const usePickups = ({ status, branchId }: { status: PickupStatus | null; branchId: string | null }) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["cash-pickups", tenantId, { status, branchId }],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: PAGE_SIZE };
      if (status) params.status = status;
      if (branchId) params.branchId = branchId;
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<PickupsPage>(`/ops/tenants/${tenantId}/cash-pickups`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    // Keeps the last rows up while a new filter loads, but never another bureau's pickups.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const isNotFound = (error: unknown) => isAxiosError(error) && error.response?.status === NOT_FOUND;

/**
 * A mutation, not a query: the API rate limits lookups and the answer can carry beneficiary details,
 * so it runs on submit and never sits in the query cache. A 404 is shown inline, not toasted.
 */
export const useLookupPickup = () => {
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (reference: string) =>
      axiosInstance.post<{ data: PickupLookup }>(`/ops/tenants/${tenantId}/cash-pickups/lookup`, { reference }).then((r) => r.data.data),
    gcTime: 0,
    onError: (error) => {
      if (!isNotFound(error)) toast.error(apiErrorMessage(error));
    },
  });
};

/** No retry and no idempotency key: a replayed claim response could say "pay" after the claim was released. */
export const useClaimPickup = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ transferId, idType }: { transferId: string; idType: PickupIdType }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/cash-pickups`, { transferId, idType }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cash-pickups", tenantId] }),
  });
};

/** The claimant's confirm, or an admin's release or record-as-paid with a reason. */
export const useResolvePickup = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ pickupId, outcome, reason }: { pickupId: string; outcome: PickupOutcome; reason: string | null }) => {
      if (reason === null) return axiosInstance.post(`/ops/tenants/${tenantId}/cash-pickups/${pickupId}/confirm`);
      return axiosInstance.post(`/ops/tenants/${tenantId}/cash-pickups/${pickupId}/resolve`, { outcome, reason });
    },
    onSuccess: (_result, { outcome }) => {
      toast.success(outcome === "CONFIRMED" ? "Recorded as paid" : "Claim released");
    },
    // Refreshes on failure too: a 409 means someone else resolved it first.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["cash-pickups", tenantId] }),
  });
};

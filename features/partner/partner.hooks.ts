import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { apiErrorMessage } from "@/lib/api-error";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { PartnerConnection, PartnerOptionsPage, PartnerSecrets, PartnersPage, PartnersParams } from "./partner.types";

const PARTNER_OPTIONS_PAGE_SIZE = 100;

export const usePartners = ({ page, limit }: PartnersParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["partner-connections", tenantId, { page, limit }],
    queryFn: () =>
      axiosInstance.get<PartnersPage>(`/ops/tenants/${tenantId}/partner-connections`, { params: { page, limit } }).then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's partners.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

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

/** Pause or turn on. The directory and the route picker both refetch, since the picker lists active partners only. */
export const useSetPartnerStatus = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ partnerId, status }: { partnerId: string; status: PartnerConnection["status"] }) =>
      axiosInstance.patch(`/ops/tenants/${tenantId}/partner-connections/${partnerId}`, { status }),
    // Returning the refetch keeps the button pending until the directory shows the new status.
    onSuccess: (_result, { status }) => {
      toast.success(status === "ACTIVE" ? "Partner turned on" : "Partner paused");
      return queryClient.invalidateQueries({ queryKey: ["partner-connections", tenantId] });
    },
  });
};

export const useSaveSettlementTerms = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ partnerId, settlementCycleDays }: { partnerId: string; settlementCycleDays: number }) =>
      axiosInstance.patch(`/ops/tenants/${tenantId}/partner-connections/${partnerId}`, { settlementCycleDays }),
    onSuccess: () => {
      toast.success("Settlement terms saved");
      return queryClient.invalidateQueries({ queryKey: ["partner-connections", tenantId] });
    },
  });
};

/** Fund in advance or settle later. A 409 is shown inline by the dialog, so only other failures toast. */
export const useSavePayoutFunding = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ partnerId, payoutPrefunded }: { partnerId: string; payoutPrefunded: boolean }) =>
      axiosInstance.patch(`/ops/tenants/${tenantId}/partner-connections/${partnerId}`, { payoutPrefunded }),
    onSuccess: () => {
      toast.success("Payout funding saved");
      return queryClient.invalidateQueries({ queryKey: ["partner-connections", tenantId] });
    },
    onError: (error) => {
      const isBlocked = isAxiosError(error) && error.response?.status === 409;
      if (!isBlocked) toast.error(apiErrorMessage(error));
    },
  });
};

/** Write-only. The caller resets the mutation once it settles; with gcTime 0 that drops the keys from the cache at once. */
export const useSavePartnerKeys = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ partnerId, secrets }: { partnerId: string; secrets: PartnerSecrets }) =>
      axiosInstance.put(`/ops/tenants/${tenantId}/partner-connections/${partnerId}/secrets`, secrets),
    gcTime: 0, 
    onSuccess: () => {
      toast.success("Keys saved");
      return queryClient.invalidateQueries({ queryKey: ["partner-connections", tenantId] });
    },
  });
};

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { CurrencyCapsPage, CurrencyCapsParams, CurrencyLimitInput } from "./currency-limit.types";

const CREATED = 201;

export const useCurrencyCaps = ({ page, limit }: CurrencyCapsParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["currency-limits", tenantId, { page, limit }],
    queryFn: () => axiosInstance.get<CurrencyCapsPage>(`/ops/tenants/${tenantId}/currency-limits`, { params: { page, limit } }).then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's caps.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const useSetCurrencyLimit = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ currency, input }: { currency: string; input: CurrencyLimitInput }) =>
      axiosInstance.put(`/ops/tenants/${tenantId}/currency-limits/${currency}`, input),
    // Returning the refetch keeps the dialog pending until the list shows the saved caps.
    // The key names this bureau, so no other bureau's list is refetched.
    onSuccess: (response) => {
      toast.success(response.status === CREATED ? "Caps set" : "Caps saved");
      return queryClient.invalidateQueries({ queryKey: ["currency-limits", tenantId] });
    },
  });
};

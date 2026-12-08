import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { CustomerBeneficiariesPage, CustomersPage, CustomersParams, CustomerStatus } from "./customer.types";

const BENEFICIARY_PAGE_SIZE = 20;

export const useCustomers = ({ page, limit, search, kycStatus, status }: CustomersParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["customers", tenantId, { page, limit, search, kycStatus, status }],
    queryFn: () =>
      axiosInstance
        // axios leaves out undefined params, and the API refuses an empty search.
        .get<CustomersPage>(`/ops/tenants/${tenantId}/customers`, {
          params: { page, limit, search: search || undefined, kycStatus: kycStatus ?? undefined, status: status ?? undefined },
        })
        .then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's customers.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** Fetched only while the customer's record is open. */
export const useCustomerBeneficiaries = (customerId: string, isEnabled: boolean) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["customer-beneficiaries", tenantId, customerId],
    queryFn: ({ pageParam }) =>
      axiosInstance
        .get<CustomerBeneficiariesPage>(`/ops/tenants/${tenantId}/customers/${customerId}/beneficiaries`, {
          params: { page: pageParam, limit: BENEFICIARY_PAGE_SIZE },
        })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined),
    enabled: isEnabled,
  });
};

/** Suspend an active customer or reactivate a suspended one; both need the audit reason. */
export const useChangeCustomerStatus = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ customerId, from, reason }: { customerId: string; from: CustomerStatus; reason: string }) => {
      const action = from === "ACTIVE" ? "suspend" : "reactivate";
      return axiosInstance.post(`/ops/tenants/${tenantId}/customers/${customerId}/${action}`, { reason });
    },
    // Returning the refetch keeps the mutation pending until the list shows the new status.
    onSuccess: (_result, { from }) => {
      toast.success(from === "ACTIVE" ? "Customer suspended" : "Customer reactivated");
      return queryClient.invalidateQueries({ queryKey: ["customers", tenantId] });
    },
  });
};

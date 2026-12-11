import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import type { LedgerAccountsPage, LedgerPostingsPage, LedgerSummary } from "./ledger.types";

const POSTINGS_PAGE_SIZE = 20;

// The API holds every ledger read to the console's environment; the client never names one.

/** Only currencies the ledger has accounts in. */
export const useLedgerCurrencies = () => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["ledger-currencies", tenantId],
    queryFn: () => axiosInstance.get<{ data: string[] }>(`/ops/tenants/${tenantId}/ledger/currencies`).then((r) => r.data.data),
  });
};

export const useLedgerSummary = (currency: string | null) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["ledger-summary", tenantId, currency],
    queryFn: () =>
      axiosInstance.get<{ data: LedgerSummary }>(`/ops/tenants/${tenantId}/ledger/summary`, { params: { currency } }).then((r) => r.data.data),
    enabled: !!currency,
  });
};

export const useLedgerAccounts = ({ currency, page, limit }: { currency: string | null; page: number; limit: number }) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["ledger-accounts", tenantId, { currency, page, limit }],
    queryFn: () =>
      axiosInstance
        .get<LedgerAccountsPage>(`/ops/tenants/${tenantId}/ledger/accounts`, { params: { currency, page, limit } })
        .then((r) => r.data),
    enabled: !!currency,
    // Keeps the last page up while the next loads, but never another bureau's accounts.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** Fetched only while the account's statement is open. */
export const useAccountPostings = (accountId: string, isEnabled: boolean) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["ledger-postings", tenantId, accountId],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: POSTINGS_PAGE_SIZE };
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<LedgerPostingsPage>(`/ops/tenants/${tenantId}/ledger/accounts/${accountId}/postings`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    enabled: isEnabled,
  });
};

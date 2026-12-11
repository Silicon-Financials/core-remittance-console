import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import { MAX_ALLOCATIONS } from "./settlement.rules";
import type {
  CursorPage,
  DueDays,
  MockPaymentBody,
  MockPaymentResult,
  ObligationStatus,
  SettlementObligation,
  SettlementPayment,
  SettlementPosition,
  SettlementScope,
  SkippedObligation,
} from "./settlement.types";

const PAGE_SIZE = 20;
// Positions are one card per partner, side and currency: a handful, so one capped page.
const POSITIONS_LIMIT = 100;

// The API holds every settlement read to the bureau and the console's environment.

/** Drops nulls, so the server only sees the filters that are set. */
const scopeParams = (scope: SettlementScope) => {
  const params: Record<string, string> = {};
  if (scope.connectionId) params.connectionId = scope.connectionId;
  if (scope.side) params.side = scope.side;
  if (scope.currency) params.currency = scope.currency;
  return params;
};

export const useSettlementPositions = () => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["settlement-positions", tenantId],
    queryFn: () =>
      axiosInstance
        .get<{ data: SettlementPosition[] }>(`/ops/tenants/${tenantId}/settlement/positions`, { params: { limit: POSITIONS_LIMIT } })
        .then((r) => r.data.data),
  });
};

export const useDueDays = () => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["settlement-due-days", tenantId],
    queryFn: () => axiosInstance.get<{ data: DueDays }>(`/ops/tenants/${tenantId}/settlement/due-days`).then((r) => r.data.data),
  });
};

export const useObligations = (scope: SettlementScope, status: ObligationStatus | null) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["settlement-obligations", tenantId, { ...scope, status }],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { ...scopeParams(scope), limit: PAGE_SIZE };
      if (status) params.status = status;
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<CursorPage<SettlementObligation>>(`/ops/tenants/${tenantId}/settlement/obligations`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const usePayments = (scope: SettlementScope) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["settlement-payments", tenantId, scope],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { ...scopeParams(scope), limit: PAGE_SIZE };
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<CursorPage<SettlementPayment>>(`/ops/tenants/${tenantId}/settlement/payments`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const useSkippedObligations = () => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["settlement-skipped", tenantId],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: PAGE_SIZE };
      if (pageParam !== null) params.cursor = pageParam;
      return axiosInstance.get<CursorPage<SkippedObligation>>(`/ops/tenants/${tenantId}/settlement/skipped`, { params }).then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
  });
};

/** The items one payment can be applied to, oldest due first: the most one payment may allocate. */
export const useOutstandingFor = (scope: SettlementScope) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["settlement-obligations", tenantId, { ...scope, status: "OUTSTANDING", limit: MAX_ALLOCATIONS }],
    queryFn: () => {
      const params = { ...scopeParams(scope), status: "OUTSTANDING", limit: MAX_ALLOCATIONS };
      return axiosInstance.get<CursorPage<SettlementObligation>>(`/ops/tenants/${tenantId}/settlement/obligations`, { params }).then((r) => r.data.data);
    },
  });
};

export const useRecordSettlement = () => {
  const { tenantId } = useBureau();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: MockPaymentBody) =>
      axiosInstance.post<{ data: MockPaymentResult }>(`/ops/tenants/${tenantId}/settlement/mock-payments`, body).then((r) => r.data.data),
    onSuccess: () => {
      toast.success("Settlement recorded");
      // A payment moves settlement figures, the ledger and each transfer's outstanding amount.
      const keys = ["settlement-positions", "settlement-due-days", "settlement-obligations", "settlement-payments", "ledger-summary", "ledger-accounts", "ledger-postings", "transfer"];
      return Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key, tenantId] })));
    },
  });
};

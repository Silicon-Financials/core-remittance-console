import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type {
  CaseAction,
  CaseFilters,
  CursorPage,
  PartnerStatement,
  ReconciliationCase,
  ReconciliationSummary,
  ResolveExternallyBody,
  StatementLinesPage,
} from "./reconciliation.types";

const PAGE_SIZE = 20;

// The API holds every reconciliation read and resolution to the bureau and the console's environment.

export const useReconciliationSummary = () => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["reconciliation-summary", tenantId],
    queryFn: () =>
      axiosInstance.get<{ data: ReconciliationSummary }>(`/ops/tenants/${tenantId}/reconciliation/summary`).then((r) => r.data.data),
  });
};

export const useCases = ({ status, kind, search }: CaseFilters) => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["reconciliation-cases", tenantId, { status, kind, search }],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { status, limit: PAGE_SIZE };
      if (kind) params.kind = kind;
      if (search) params.search = search;
      if (pageParam) params.cursor = pageParam;
      return axiosInstance
        .get<CursorPage<ReconciliationCase>>(`/ops/tenants/${tenantId}/reconciliation/cases`, { params })
        .then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

export const useStatements = () => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["reconciliation-statements", tenantId],
    queryFn: ({ pageParam }) => {
      const params: Record<string, string | number> = { limit: PAGE_SIZE };
      if (pageParam) params.cursor = pageParam;
      return axiosInstance
        .get<CursorPage<PartnerStatement>>(`/ops/tenants/${tenantId}/reconciliation/statements`, { params })
        .then((r) => r.data);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
  });
};

export const useStatementLines = (statementId: string, { page, limit }: { page: number; limit: number }) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["reconciliation-statement-lines", tenantId, statementId, { page, limit }],
    queryFn: () =>
      axiosInstance
        .get<StatementLinesPage>(`/ops/tenants/${tenantId}/reconciliation/statements/${statementId}/lines`, { params: { page, limit } })
        .then((r) => r.data),
    placeholderData: keepPreviousData,
    enabled: !!statementId,
  });
};

const ACTION_PATH: Record<CaseAction, string> = { APPLY: "apply-result", DISMISS: "dismiss" };

/** Apply the partner's result, or dismiss a false alarm, with a reason. */
export const useResolveCase = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ caseId, action, reason }: { caseId: string; action: CaseAction; reason: string }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/reconciliation/cases/${caseId}/${ACTION_PATH[action]}`, { reason }),
    onSuccess: (_result, { action }) => {
      if (action === "APPLY") toast.success("Partner result applied");
      if (action === "DISMISS") toast.success("Case dismissed");
      const keys = ["reconciliation-summary", "reconciliation-cases", "reconciliation-statements", "reconciliation-statement-lines"];
      // A dismissal moves no money; an applied result can settle the operation and move the transfer on.
      if (action === "APPLY") {
        keys.push("transfers", "transfer", "ledger-summary", "ledger-accounts", "ledger-postings");
        keys.push("settlement-positions", "settlement-due-days", "settlement-obligations", "settlement-skipped", "liquidity-accounts");
      }
      return Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key, tenantId] })));
    },
  });
};

/** Records a shortfall corrected outside the app. No money moves here, so only reconciliation refreshes. */
export const useResolveExternally = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ caseId, body }: { caseId: string; body: ResolveExternallyBody }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/reconciliation/cases/${caseId}/resolve-externally`, body),
    onSuccess: () => {
      toast.success("Case resolved externally");
      const keys = ["reconciliation-summary", "reconciliation-cases", "reconciliation-statements", "reconciliation-statement-lines"];
      return Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key, tenantId] })));
    },
  });
};

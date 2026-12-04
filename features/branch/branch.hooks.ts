import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { Branch, BranchesPage, BranchesParams, CreateBranchInput, UpdateBranchInput } from "./branch.types";

export const useBranches = ({ page, limit }: BranchesParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["branches", tenantId, { page, limit }],
    queryFn: () =>
      axiosInstance.get<BranchesPage>(`/ops/tenants/${tenantId}/branches`, { params: { page, limit } }).then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's branches.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

const BRANCH_OPTIONS_PAGE_SIZE = 100;

/** Every branch, a page at a time, for pickers. Shares the "branches" prefix, so branch writes refresh it. */
export const useBranchOptions = () => {
  const { tenantId } = useBureau();

  return useInfiniteQuery({
    queryKey: ["branches", tenantId, "options"],
    queryFn: ({ pageParam }) =>
      axiosInstance
        .get<BranchesPage>(`/ops/tenants/${tenantId}/branches`, { params: { page: pageParam, limit: BRANCH_OPTIONS_PAGE_SIZE } })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined),
  });
};

export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (input: CreateBranchInput) =>
      axiosInstance.post<{ data: Branch }>(`/ops/tenants/${tenantId}/branches`, input).then((r) => r.data.data),
    onSuccess: () => {
      toast.success("Branch added");
      void queryClient.invalidateQueries({ queryKey: ["branches", tenantId] });
    },
  });
};

export const useUpdateBranch = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ branchId, input }: { branchId: string; input: UpdateBranchInput }) =>
      axiosInstance.patch<{ data: Branch }>(`/ops/tenants/${tenantId}/branches/${branchId}`, input).then((r) => r.data.data),
    onSuccess: (_branch, { input }) => {
      let message = "Branch renamed";
      if (input.status === "ENABLED") message = "Branch turned on";
      if (input.status === "DISABLED") message = "Branch paused";
      toast.success(message);
      void queryClient.invalidateQueries({ queryKey: ["branches", tenantId] });
      // A teller's own branch name is part of their workspace access.
      void queryClient.invalidateQueries({ queryKey: ["console-access"] });
    },
  });
};

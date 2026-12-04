import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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

export const useCreateBranch = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (input: CreateBranchInput) =>
      axiosInstance.post<{ data: Branch }>(`/ops/tenants/${tenantId}/branches`, input).then((r) => r.data.data),
    onSuccess: () => {
      toast.success("Branch added");
      queryClient.invalidateQueries({ queryKey: ["branches", tenantId] });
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
      queryClient.invalidateQueries({ queryKey: ["branches", tenantId] });
      // A teller's own branch name is part of their workspace access.
      queryClient.invalidateQueries({ queryKey: ["console-access"] });
    },
  });
};

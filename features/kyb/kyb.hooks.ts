import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useBureau, useConsoleWorkspace } from "@/features/workspace/workspace.hooks";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import type { BureauKyb, KybDetailChanges, KybUpload } from "./kyb.types";

/** The active bureau's verification file. Shared by the verification page and the sidebar meter. */
export const useKyb = () => {
  const { bureau } = useConsoleWorkspace();
  const tenantId = bureau?.tenantId ?? "";

  return useQuery({
    queryKey: ["kyb", tenantId],
    queryFn: () => axiosInstance.get<{ data: BureauKyb }>(`/ops/tenants/${tenantId}/kyb`).then((r) => r.data.data),
    // The route is ADMIN-only, and the sidebar calls this for every role.
    enabled: bureau?.role === "ADMIN",
  });
};

// Each write answers with only a fragment of the file, so every one refetches it.
// Returning the refetch keeps the mutation pending until the page shows the new file.

export const useSaveKybDetails = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (changes: KybDetailChanges) => axiosInstance.patch(`/ops/tenants/${tenantId}/kyb`, changes),
    onSuccess: () => {
      toast.success("Details saved");
      return queryClient.invalidateQueries({ queryKey: ["kyb", tenantId] });
    },
  });
};

export const useUploadKybDocument = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ type, file }: KybUpload) => {
      const form = new FormData();
      form.append("type", type);
      form.append("document", file);
      return axiosInstance.post(`/ops/tenants/${tenantId}/kyb/documents`, form);
    },
    onSuccess: () => {
      toast.success("File uploaded");
      return queryClient.invalidateQueries({ queryKey: ["kyb", tenantId] });
    },
  });
};

export const useRemoveKybDocument = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (documentId: string) => axiosInstance.delete(`/ops/tenants/${tenantId}/kyb/documents/${documentId}`),
    onSuccess: () => {
      toast.success("File removed");
      return queryClient.invalidateQueries({ queryKey: ["kyb", tenantId] });
    },
  });
};

export const useSubmitKyb = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: () => axiosInstance.post(`/ops/tenants/${tenantId}/kyb/submit`),
    onSuccess: () => {
      toast.success("Sent for review");
      return queryClient.invalidateQueries({ queryKey: ["kyb", tenantId] });
    },
  });
};

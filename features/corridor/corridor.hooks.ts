import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useBureau } from "@/features/workspace/workspace.hooks";
import { apiErrorMessage } from "@/lib/api-error";
import { axiosInstance } from "@/lib/axios";
import { toast } from "@/lib/toast";
import { CORRIDOR_DESTINATION } from "./corridor.rules";
import type { CorridorChanges, CorridorRoute, CorridorsPage, CorridorsParams, NewCorridorInput, NewRouteInput } from "./corridor.types";

export const useCorridors = ({ page, limit }: CorridorsParams) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["corridors", tenantId, { page, limit }],
    queryFn: () =>
      axiosInstance.get<CorridorsPage>(`/ops/tenants/${tenantId}/corridors`, { params: { page, limit } }).then((r) => r.data),
    // Keeps the last page up while the next loads, but never another bureau's corridors.
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === tenantId ? previous : undefined),
  });
};

/** One corridor's routes. The API bounds the list, so it is not paged. */
export const useCorridorRoutes = (corridorId: string) => {
  const { tenantId } = useBureau();

  return useQuery({
    queryKey: ["corridor-routes", tenantId, corridorId],
    queryFn: () =>
      axiosInstance.get<{ data: CorridorRoute[] }>(`/ops/tenants/${tenantId}/corridors/${corridorId}/routes`).then((r) => r.data.data),
    enabled: !!corridorId,
  });
};

export const useCreateCorridor = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: (input: NewCorridorInput) => axiosInstance.post(`/ops/tenants/${tenantId}/corridors`, { ...CORRIDOR_DESTINATION, ...input }),
    onSuccess: () => {
      toast.success("Corridor added");
      void queryClient.invalidateQueries({ queryKey: ["corridors", tenantId] });
    },
    onError: (error) => {
      // The API's duplicate message lists column names, so it is said in plain words here.
      const isDuplicate = isAxiosError(error) && error.response?.status === 409;
      if (isDuplicate) toast.error("You already have a corridor from that country in that currency.");
      else toast.error(apiErrorMessage(error));
    },
  });
};

export const useUpdateCorridor = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ corridorId, changes }: { corridorId: string; changes: CorridorChanges }) =>
      axiosInstance.patch(`/ops/tenants/${tenantId}/corridors/${corridorId}`, changes),
    // Returning the refetch keeps the save pending until the dialog shows the saved values.
    onSuccess: () => {
      toast.success("Corridor saved");
      return queryClient.invalidateQueries({ queryKey: ["corridors", tenantId] });
    },
  });
};

export const useCreateRoute = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ corridorId, input }: { corridorId: string; input: NewRouteInput }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/corridors/${corridorId}/routes`, input),
    onSuccess: (_result, { corridorId }) => {
      toast.success("Route added. Turn it on when you are ready.");
      void queryClient.invalidateQueries({ queryKey: ["corridor-routes", tenantId, corridorId] });
    },
  });
};

/** Turning on asks both partners first, so it can take a few seconds and can be refused. */
export const useSetRouteEnabled = () => {
  const queryClient = useQueryClient();
  const { tenantId } = useBureau();

  return useMutation({
    mutationFn: ({ corridorId, routeId, enabled }: { corridorId: string; routeId: string; enabled: boolean }) =>
      axiosInstance.post(`/ops/tenants/${tenantId}/corridors/${corridorId}/routes/${routeId}/${enabled ? "enable" : "disable"}`),
    onSuccess: (_result, { corridorId, enabled }) => {
      toast.success(enabled ? "Route turned on" : "Route turned off");
      void queryClient.invalidateQueries({ queryKey: ["corridor-routes", tenantId, corridorId] });
      // Each corridor's enabled-route count moves with it.
      void queryClient.invalidateQueries({ queryKey: ["corridors", tenantId] });
    },
  });
};

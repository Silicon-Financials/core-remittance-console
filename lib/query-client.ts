import { QueryClient } from "@tanstack/react-query";

import { apiErrorMessage } from "@/lib/api-error";
import { toast } from "@/lib/toast";

export const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: 1 },
      mutations: {
        onError: (error) => {
          toast.error(apiErrorMessage(error));
        },
      },
    },
  });

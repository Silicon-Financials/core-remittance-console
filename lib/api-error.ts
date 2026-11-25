import { isAxiosError } from "axios";

interface ApiErrorBody {
  error?: { message?: string; code?: string };
}

// The API's message is written for users; axios's own message is only a status line.
export const apiErrorMessage = (error: unknown): string => {
  if (isAxiosError<ApiErrorBody>(error)) return error.response?.data?.error?.message ?? error.message;
  return error instanceof Error ? error.message : "Something went wrong";
};

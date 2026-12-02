import axios, { isAxiosError } from "axios";

// Relative: next.config.ts rewrites /api to the backend, so the session cookie stays first-party.
// No default Content-Type: forcing JSON makes axios serialise FormData uploads to JSON.
export const axiosInstance = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
});

// proxy.ts only sees that a cookie exists; a revoked or expired session surfaces here as a 401.
// A full page load, not router.push, so the old user's React Query cache goes with it.
axiosInstance.interceptors.response.use(undefined, (error: unknown) => {
  const isUnauthorized = isAxiosError(error) && error.response?.status === 401;
  // Server-side calls have no page to leave.
  if (isUnauthorized && typeof window !== "undefined" && window.location.pathname !== "/sign-in") {
    const next = window.location.pathname + window.location.search;
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload is the point
    window.location.assign(`/sign-in?next=${encodeURIComponent(next)}`);
  }
  return Promise.reject(error);
});

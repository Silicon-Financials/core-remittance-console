import axios from "axios";

// Relative: next.config.ts rewrites /api to the backend, so the session cookie stays first-party.
// No default Content-Type: forcing JSON makes axios serialise FormData uploads to JSON.
export const axiosInstance = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
});

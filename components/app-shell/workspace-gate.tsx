"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isAxiosError } from "axios";

import { useSession } from "@/features/auth/auth.hooks";
import { useConsoleAccess, useConsoleWorkspace } from "@/features/workspace/workspace.hooks";
import { redirectFor } from "./nav-items";
import { AccessRetry, ConsoleLoading, NoConsoleAccess } from "./workspace-states";

// Decides what the console shows before any page renders. It only spares people pages they cannot use:
// the API's requireTenantMember and requirePlatformAdmin remain the authority on every call.
export function WorkspaceGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const session = useSession();
  const access = useConsoleAccess();
  const { isPlatformAdmin, bureau, isSavedBureauUnloaded } = useConsoleWorkspace();

  const isSignedOut = !session.isPending && !session.error && !session.data;

  // axios is already sending a 401 to sign-in, so it is not offered a retry.
  const isUnauthorized = isAxiosError(access.error) && access.error.response?.status === 401;
  // isLoadingError: only a failed first load. A failed "load more" keeps the console up.
  const hasFailed = Boolean(session.error) || (access.isLoadingError && !isUnauthorized);

  // Stops looking if the next page fails; the first bureau is used instead.
  const isFindingSavedBureau = isSavedBureauUnloaded && !access.isFetchNextPageError;
  const isResolved = access.isSuccess && !isFindingSavedBureau;
  const hasAccess = isPlatformAdmin || bureau !== null;

  // Recomputed on every render, so a new path or a switched bureau is checked against the role it has now.
  let redirectTo: string | null = null;
  if (isResolved && hasAccess) redirectTo = redirectFor(pathname, { isPlatformAdmin, role: bureau?.role ?? null });

  useEffect(() => {
    if (!isSignedOut) return;
    // A full load, like the axios 401 handler, so nothing cached for the old session survives.
    const next = window.location.pathname + window.location.search;
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload is the point
    window.location.assign(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [isSignedOut]);

  const { isFetchingNextPage, fetchNextPage } = access;
  useEffect(() => {
    if (isFindingSavedBureau && !isFetchingNextPage) void fetchNextPage();
  }, [isFindingSavedBureau, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const retry = () => {
    if (session.error) void session.refetch();
    void access.refetch();
  };

  if (hasFailed) return <AccessRetry onRetry={retry} />;
  if (!isResolved) return <ConsoleLoading />;
  if (!hasAccess) return <NoConsoleAccess />;
  // Holds the page back while the redirect is in flight, so a forbidden page never flashes.
  if (redirectTo) return <ConsoleLoading />;

  return children;
}

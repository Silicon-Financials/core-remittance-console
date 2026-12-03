import { usePathname } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";

import type { Workspace } from "@/components/app-shell/shell.types";
import { useSession } from "@/features/auth/auth.hooks";
import { axiosInstance } from "@/lib/axios";
import { useWorkspaceStore } from "./workspace.store";
import type { BureauMembership, ConsoleAccessPage } from "./workspace.types";

const MEMBERSHIP_PAGE_SIZE = 50;

export const useConsoleAccess = () => {
  const { data: session } = useSession();
  const userId = session?.user.id ?? "";

  return useInfiniteQuery({
    // Per user, so one person's access is never read as another's.
    queryKey: ["console-access", userId],
    queryFn: ({ pageParam }) =>
      axiosInstance
        .get<ConsoleAccessPage>("/console/access", { params: { page: pageParam, limit: MEMBERSHIP_PAGE_SIZE } })
        .then((r) => r.data),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined),
    enabled: !!userId,
  });
};

/** The verified workspace: the user's platform access, their bureaus, and the bureau that is active. */
export const useConsoleWorkspace = () => {
  const pathname = usePathname();
  const { data: session } = useSession();
  const access = useConsoleAccess();
  const userId = session?.user.id ?? "";
  const savedTenantId = useWorkspaceStore((state) => state.tenantIdByUser[userId]);
  const saveTenantId = useWorkspaceStore((state) => state.saveTenantId);

  const pages = access.data?.pages ?? [];
  const memberships = pages.flatMap((page) => page.data.memberships);
  const isPlatformAdmin = pages[0]?.data.isPlatformAdmin ?? false;

  // The saved bureau wins while the user is still a member of it; otherwise the first one.
  const savedBureau = memberships.find((membership) => membership.tenantId === savedTenantId);
  let bureau: BureauMembership | null = memberships[0] ?? null;
  if (savedBureau) bureau = savedBureau;

  // The saved bureau may sit on a membership page that is not loaded yet.
  const isSavedBureauUnloaded = savedTenantId !== undefined && !savedBureau && access.hasNextPage;

  // Shared pages like /account belong to the bureau side unless the user has no bureau.
  let workspace: Workspace = "bureau";
  if (pathname.startsWith("/platform") || bureau === null) workspace = "platform";

  return {
    workspace,
    isPlatformAdmin,
    memberships,
    bureau,
    isSavedBureauUnloaded,
    selectBureau: (tenantId: string) => saveTenantId(userId, tenantId),
    hasMoreMemberships: access.hasNextPage,
    isLoadingMoreMemberships: access.isFetchingNextPage,
    loadMoreMemberships: () => access.fetchNextPage(),
  };
};

/** The active bureau membership, for bureau pages. WorkspaceGate guarantees one exists there. */
export const useBureau = (): BureauMembership => {
  const { bureau } = useConsoleWorkspace();
  if (!bureau) throw new Error("useBureau was called outside a bureau page");
  return bureau;
};

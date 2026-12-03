"use client";

import { useRouter } from "next/navigation";
import { LogOutIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { useSession, useSignOut } from "@/features/auth/auth.hooks";

const SCREEN = "flex min-h-svh flex-col items-center justify-center bg-background p-6";

export function ConsoleLoading() {
  return (
    <div className={SCREEN} role="status" aria-label="Loading your workspace">
      <Spinner className="size-5 text-muted-foreground" />
    </div>
  );
}

export function AccessRetry({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={SCREEN}>
      <Empty className="flex-none">
        <EmptyHeader>
          <EmptyTitle>We couldn’t load your workspace</EmptyTitle>
          <EmptyDescription>Nothing is wrong with your account. Check your connection and try again.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button onClick={onRetry}><RotateCwIcon />Try again</Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

export function NoConsoleAccess() {
  const router = useRouter();
  const signOut = useSignOut();
  const { data: session } = useSession();

  return (
    <div className={SCREEN}>
      <Empty className="flex-none">
        <EmptyHeader>
          <EmptyTitle>No console access</EmptyTitle>
          <EmptyDescription>
            {session?.user.email} is not on any bureau’s staff. Ask a bureau admin to invite you, or sign in with another account.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            variant="outline"
            disabled={signOut.isPending}
            onClick={() => signOut.mutate(undefined, { onSuccess: () => router.replace("/sign-in") })}
          >
            <LogOutIcon />Log out
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}

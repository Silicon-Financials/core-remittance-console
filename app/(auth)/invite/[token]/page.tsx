import { Suspense } from "react";

import { InviteAcceptance } from "@/components/auth/invite-acceptance";
import { SAMPLE_INVITATIONS_BY_TOKEN } from "@/features/auth/auth.sample";

// With cacheComponents, reading params is request-time work, so it waits inside a Suspense boundary.
async function InviteFromParams({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <InviteAcceptance preview={SAMPLE_INVITATIONS_BY_TOKEN[token] ?? null} />;
}

export default function InvitePage({ params }: PageProps<"/invite/[token]">) {
  return (
    <Suspense fallback={null}>
      <InviteFromParams params={params} />
    </Suspense>
  );
}

import { Suspense } from "react";

import { BureauDetailView } from "@/components/bureau/bureau-detail-view";

// With cacheComponents, reading params is request-time work, so it waits inside a Suspense boundary.
async function BureauFromParams({ params }: { params: Promise<{ bureauId: string }> }) {
  const { bureauId } = await params;
  return <BureauDetailView bureauId={bureauId} />;
}

export default function BureauPage({ params }: PageProps<"/platform/bureaus/[bureauId]">) {
  return (
    <Suspense fallback={null}>
      <BureauFromParams params={params} />
    </Suspense>
  );
}

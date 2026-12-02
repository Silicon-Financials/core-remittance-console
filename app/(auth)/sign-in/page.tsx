import { Suspense } from "react";

import { SignInForm } from "@/components/auth/sign-in-form";

// With cacheComponents, reading searchParams is request-time work, so it waits inside a Suspense boundary.
async function SignInFromParams({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  // Same-origin paths only: "//evil.com" and "/\evil.com" are read by browsers as other hosts.
  const isSafePath = typeof next === "string" && /^\/(?![/\\])/.test(next);
  return <SignInForm next={isSafePath ? next : "/overview"} />;
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <Suspense fallback={null}>
      <SignInFromParams searchParams={searchParams} />
    </Suspense>
  );
}

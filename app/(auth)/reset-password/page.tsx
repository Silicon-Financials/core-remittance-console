import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

// Better Auth's emailed link checks the token, then lands here with ?token=… or ?error=INVALID_TOKEN.
async function ResetFromParams({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={typeof token === "string" ? token : null} />;
}

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <Suspense fallback={null}>
      <ResetFromParams searchParams={searchParams} />
    </Suspense>
  );
}

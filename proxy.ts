import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Only checks a session cookie is present, to send signed-out visitors to sign in before the console
// renders. It never proves the session is valid: the API's requireAuth does that on every call.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();

  const signIn = new URL("/sign-in", request.url);
  signIn.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(signIn);
}

// Everything except the auth screens, the API rewrite, Next's own files and public assets.
export const config = {
  matcher: ["/((?!api|_next|auth/|favicon\\.ico|sign-in|forgot-password|reset-password|invite/).*)"],
};

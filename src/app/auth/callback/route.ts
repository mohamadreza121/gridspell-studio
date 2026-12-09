import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/env";
import { accountPath, portalDestination } from "@/features/auth/destination";
import { finishWorkspaceSignIn } from "@/features/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const siteUrl = getSiteUrl();
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const requestedNext = url.searchParams.get("next");
  const next = portalDestination(requestedNext);

  if (tokenHash) {
    const verifyUrl = new URL("/auth/verify", siteUrl);
    verifyUrl.search = new URLSearchParams({ token_hash: tokenHash, next }).toString();
    const response = NextResponse.redirect(verifyUrl);
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const destination =
        requestedNext === "/update-password"
          ? requestedNext
          : await finishWorkspaceSignIn(supabase, data.user, next);
      return NextResponse.redirect(new URL(destination, siteUrl));
    }
  }

  return NextResponse.redirect(
    new URL(
      accountPath("/login", next, {
        error: "The authentication link is invalid or has expired."
      }),
      siteUrl
    )
  );
}

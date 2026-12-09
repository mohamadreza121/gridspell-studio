import { NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/env";
import {
  accountPath,
  portalDestination,
  verificationCookie
} from "@/features/auth/destination";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const siteUrl = getSiteUrl();
  const token = url.searchParams.get("token_hash");
  const next = portalDestination(url.searchParams.get("next"));

  if (!token || !/^[a-zA-Z0-9_-]{20,256}$/.test(token)) {
    return NextResponse.redirect(
      new URL(
        accountPath("/sign-up", next, {
          error: "The verification link is invalid."
        }),
        siteUrl
      )
    );
  }

  const response = NextResponse.redirect(new URL("/confirm-account", siteUrl));
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(verificationCookie, JSON.stringify({ token, next }), {
    httpOnly: true,
    sameSite: "lax",
    secure: url.protocol === "https:",
    path: "/",
    maxAge: 900
  });
  return response;
}

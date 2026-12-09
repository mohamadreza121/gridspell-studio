"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, MailCheck } from "lucide-react";
import { accountPath } from "@/features/auth/destination";
import { registerClientAction } from "@/features/auth/actions";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { PendingButton } from "@/components/ui/PendingButton";

export function RegistrationForm({
  next,
  resendOnly
}: {
  next: string;
  resendOnly: boolean;
}) {
  const [state, action] = useActionState(registerClientAction, { attempts: 0 });
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const resend = resendOnly || Boolean(state.sent);
  const captchaConfigured = Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.NEXT_PUBLIC_TURNSTILE_PREVIEW_SITE_KEY
  );

  return (
    <>
      <form action={action} className="mt-7 grid gap-4">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="intent" value={resend ? "resend" : "register"} />
        {state.sent && !state.error ? (
          <div
            role="status"
            className="flex gap-3 rounded-xl border border-[#8de2c3]/25 bg-[#8de2c3]/8 p-4 text-sm leading-6 text-[#c9f4e5]"
          >
            <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>
              Check <strong className="break-all">{state.email}</strong> for a
              verification link. If you already have an account, sign in below.
            </p>
          </div>
        ) : null}
        {state.error ? (
          <p
            role="alert"
            className="rounded-xl border border-[#ff9aa3]/25 bg-[#ff9aa3]/8 px-4 py-3 text-sm text-[#ffb2b8]"
          >
            {state.error}
          </p>
        ) : null}
        {!resend ? (
          <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
            Full name
            <input
              name="fullName"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              className="form-field"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </label>
        ) : null}
        <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={180}
            className="form-field"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@company.com"
          />
        </label>
        {!resend ? (
          <>
            <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
              Company or workspace <span className="sr-only">(optional)</span>
              <input
                name="workspaceName"
                autoComplete="organization"
                maxLength={120}
                className="form-field"
                value={workspaceName}
                onChange={(event) => setWorkspaceName(event.target.value)}
                placeholder="Optional"
              />
            </label>
            <div className="grid gap-1.5">
              <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
                Password
                <input
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  className="form-field"
                  aria-describedby="password-length"
                />
              </label>
              <p id="password-length" className="text-xs text-[#a5abc0]">
                Use at least 12 characters.
              </p>
            </div>
          </>
        ) : null}
        {captchaConfigured ? (
          <TurnstileWidget key={state.attempts} action="client_registration" />
        ) : null}
        <PendingButton
          className="w-full"
          pendingLabel={resend ? "Sending…" : "Creating account…"}
        >
          {resend ? "Resend verification email" : "Create account"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </PendingButton>
        {resend ? (
          <Link
            href={accountPath("/login", next)}
            className="text-center text-sm text-[#c3baff] hover:underline"
          >
            Back to sign in
          </Link>
        ) : (
          <p className="text-xs leading-5 text-[#a5abc0]">
            By creating an account, you agree to the{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and acknowledge the{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </form>
      {!resend ? (
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-sm text-[#a5abc0]">
          <span>
            Already have an account?{" "}
            <Link
              href={accountPath("/login", next)}
              className="font-medium text-[#c3baff] hover:underline"
            >
              Sign in
            </Link>
          </span>
          <Link
            href={accountPath("/sign-up", next, { resend: "1" })}
            className="text-[#c3baff] hover:underline"
          >
            Resend verification
          </Link>
        </div>
      ) : null}
    </>
  );
}

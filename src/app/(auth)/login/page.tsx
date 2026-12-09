import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { PendingButton } from "@/components/ui/PendingButton";
import { signInAction } from "@/features/auth/actions";
import { accountPath, portalDestination } from "@/features/auth/destination";
import { getViewerContext } from "@/lib/supabase/auth";

type Props = {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const [params, viewer] = await Promise.all([searchParams, getViewerContext()]);
  const next = portalDestination(params.next);

  if (viewer?.staffRole) redirect("/admin");
  if (viewer) redirect(next);

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold tracking-[-.045em] sm:text-5xl">
        Sign in
      </h1>
      <p className="mt-3 text-sm leading-7 text-[#a5abc0]">
        Open your GridSpell workspace.
      </p>
      {params.error ? (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-[#ff9aa3]/25 bg-[#ff9aa3]/8 p-3 text-sm text-[#ffb2b8]"
        >
          {params.error}
        </p>
      ) : null}
      {params.message ? (
        <p
          role="status"
          className="mt-5 rounded-xl border border-[#8de2c3]/25 bg-[#8de2c3]/8 p-3 text-sm text-[#c9f4e5]"
        >
          {params.message}
        </p>
      ) : null}

      <form action={signInAction} className="mt-7 grid gap-4">
        <input type="hidden" name="next" value={next} />
        <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="form-field"
            placeholder="you@company.com"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-[#d4d7e4]">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="form-field"
          />
        </label>
        <Link
          href="/forgot-password"
          className="w-fit py-1 text-sm text-[#c3baff] hover:underline"
        >
          Forgot password?
        </Link>
        <PendingButton className="w-full" pendingLabel="Signing in…">
          Sign in <ArrowRight className="size-4" aria-hidden="true" />
        </PendingButton>
      </form>

      <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-sm text-[#a5abc0]">
        <span>
          New to GridSpell?{" "}
          <Link
            href={accountPath("/sign-up", next)}
            className="font-medium text-[#c3baff] hover:underline"
          >
            Create an account
          </Link>
        </span>
        <Link
          href={accountPath("/sign-up", next, { resend: "1" })}
          className="text-[#c3baff] hover:underline"
        >
          Resend verification
        </Link>
      </div>
    </div>
  );
}

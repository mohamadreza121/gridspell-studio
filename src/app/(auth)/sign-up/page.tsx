import { redirect } from "next/navigation";
import { RegistrationForm } from "@/components/auth/RegistrationForm";
import { portalDestination } from "@/features/auth/destination";
import { getViewerContext } from "@/lib/supabase/auth";

type Props = {
  searchParams: Promise<{ error?: string; next?: string; resend?: string }>;
};

export default async function SignUpPage({ searchParams }: Props) {
  const [params, viewer] = await Promise.all([searchParams, getViewerContext()]);
  const next = portalDestination(params.next);
  if (viewer?.staffRole) redirect("/admin");
  if (viewer) redirect(next);

  const resend = params.resend === "1";

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold tracking-[-.045em] sm:text-5xl">
        {resend ? "Verify your email" : "Create your account"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-[#a5abc0]">
        {resend
          ? "Enter your email address to request a new verification link."
          : "Get a private workspace for project requests, conversations, and approvals."}
      </p>
      {params.error ? (
        <p role="alert" className="mt-4 text-sm text-[#ffb2b8]">
          {params.error}
        </p>
      ) : null}
      <RegistrationForm
        key={resend ? "resend" : "register"}
        next={next}
        resendOnly={resend}
      />
    </div>
  );
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { verifyClientEmailAction } from "@/features/auth/actions";
import { verificationCookie } from "@/features/auth/destination";
import { PendingButton } from "@/components/ui/PendingButton";

export default async function ConfirmAccountPage() {
  const cookieStore = await cookies();
  if (!cookieStore.has(verificationCookie)) redirect("/sign-up");

  return (
    <div>
      <ShieldCheck className="size-8 text-[#a89aff]" aria-hidden="true" />
      <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight">
        Confirm your email
      </h1>
      <p className="mt-3 leading-7 text-[#a5abc0]">
        Verify this address to finish setting up your GridSpell account.
      </p>
      <form action={verifyClientEmailAction} className="mt-7">
        <PendingButton className="w-full" pendingLabel="Verifying…">
          Confirm and continue
        </PendingButton>
      </form>
    </div>
  );
}

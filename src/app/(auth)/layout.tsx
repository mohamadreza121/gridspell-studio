import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Files, MessageSquareText, PanelsTopLeft } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const workflow = [
  {
    icon: PanelsTopLeft,
    label: "Submit a project request",
    detail: "Tell us what you want to build and select a package."
  },
  {
    icon: MessageSquareText,
    label: "Work through the scope",
    detail: "Ask questions and review your proposal in the workspace."
  },
  {
    icon: Files,
    label: "Follow delivery",
    detail: "Find milestones, files, approvals, and invoices together."
  }
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      data-gridspell-auth
      className="min-h-svh bg-[#0e1019] text-[#f3f1fc] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
    >
      <div className="relative flex min-h-32 flex-col justify-between overflow-hidden border-b border-[#29263d] bg-[#141226] px-6 py-6 sm:px-10 lg:min-h-svh lg:border-r lg:border-b-0 lg:px-14 lg:py-10 xl:px-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_5%_25%,#36265f_0%,transparent_65%),radial-gradient(ellipse_at_90%_99%,#212c50_0%,transparent_58%)]"
        />
        <div
          aria-hidden="true"
          className="page-grid pointer-events-none absolute inset-0 opacity-30"
        />
        <div className="relative">
          <Logo />
        </div>
        <div className="relative my-14 hidden max-w-md lg:block">
          <p className="text-sm font-medium text-[#c3baff]">GridSpell client workspace</p>
          <p className="mt-3 text-balance font-display text-5xl font-semibold leading-[1.03] tracking-[-.06em] xl:text-6xl">
            Your website, from brief to launch.
          </p>
          <ul className="mt-10 grid gap-2.5">
            {workflow.map(({ icon: Icon, label, detail }) => (
              <li
                key={label}
                className="flex items-center gap-4 rounded-xl border border-[#a997ec]/16 bg-[#100d22]/48 p-3.5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#a89aff]/13 text-[#cebfff]">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="mt-0.5 text-xs leading-5 text-[#b6afcd]">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative hidden items-center gap-2 text-xs text-[#b6afcd] lg:flex">
          <Check className="size-4 text-[#8de2c3]" aria-hidden="true" /> Private to your
          workspace
        </div>
      </div>

      <div className="grid place-items-center px-6 py-10 sm:px-12 md:py-14">
        <div className="w-full max-w-[430px]">
          {children}
          <Link
            href="/"
            className="mt-7 inline-flex min-h-10 items-center gap-2 text-sm text-[#a5abc0] hover:text-white"
          >
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to GridSpell
          </Link>
        </div>
      </div>
    </main>
  );
}

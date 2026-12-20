"use client";

import { bookingBudget, bookingType, monthlySelection, monthlyType } from "@/config/packages";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowDown, ArrowRight } from "lucide-react";
import { directionParams, readDirection } from "@/lib/experience-lab";
import { accountPath } from "@/features/auth/destination";
import styles from "./StartProjectExperience.module.css";

const projectKeys = [
  "package",
  "estimateLow",
  "estimateHigh",
  "timeline",
  "addOns",
  "projectType",
  "monthly",
  "source",
  "design",
  "dashboard"
];

function AccountLinks({ next, selection }: { next: string; selection?: string }) {
  return (
    <div className="mt-8 grid justify-items-start gap-3">
      {selection && <p className="max-w-lg text-sm font-medium leading-6 text-[#a6e8ff]">{selection}</p>}
      <div className="flex flex-wrap gap-3">
        <Link
          href={accountPath("/sign-up", next)}
          className={styles.primaryHeroAction}
          prefetch={false}
        >
          Start in your workspace <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href={accountPath("/login", next)}
          className={styles.secondaryHeroAction}
          prefetch={false}
        >
          Sign in
        </Link>
      </div>
      <Link
        href="#project-form"
        className="inline-flex min-h-10 items-center gap-2 text-sm text-[#b9bbce] hover:text-white"
      >
        Submit a brief as a guest <ArrowDown className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function SelectedAccountLinks() {
  const search = useSearchParams();
  const query = new URLSearchParams();

  for (const key of projectKeys) {
    const value = search.get(key);
    if (value) query.set(key, value.slice(0, key === "addOns" ? 500 : 140));
  }

  const direction = readDirection(search);
  if (direction) directionParams(direction).forEach((value, key) => query.set(key, value));

  const plan = monthlySelection((query.get("monthly") ?? "").split(","));
  const selection = query.get("projectType") === bookingType
    ? bookingBudget
    : query.get("projectType") === monthlyType && plan.total
      ? `${plan.items.map(item => item.name).join(" · ")} — ${plan.price}`
      : undefined;

  return <AccountLinks selection={selection} next={`/portal/requests/new${query.size ? `?${query}` : ""}`} />;
}

export function StartProjectAccountActions() {
  return (
    <Suspense fallback={<AccountLinks next="/portal/requests/new" />}>
      <SelectedAccountLinks />
    </Suspense>
  );
}

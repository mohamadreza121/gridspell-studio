import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const surface = "min-w-0 rounded-[1rem] border border-[#282c3f] bg-[#151824]";
export const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#3c3d55] bg-none px-3.5 shadow-none text-sm font-semibold text-[#e5e0f5] hover:border-[#8b76c5] hover:bg-[#25213a]";
export const primaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-transparent bg-[#b8a7ff] bg-none px-4 shadow-none text-sm font-bold text-[#17112c] hover:bg-[#d0c4ff] disabled:opacity-50";

export function WorkspaceHeading({
  title,
  description,
  children
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="break-words font-display text-[clamp(1.85rem,3.3vw,2.75rem)] leading-tight font-semibold tracking-[-.045em]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#a4aac0]">{description}</p>
        ) : null}
      </div>
      {children}
    </header>
  );
}

export function WorkspacePanel({
  title,
  detail,
  action,
  children,
  className,
  id
}: {
  title: string;
  detail?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn(surface, "scroll-mt-20 p-4 sm:p-5", className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-[-.02em] text-[#f2f1fa]">
            {title}
          </h2>
          {detail ? (
            <p className="mt-1 text-xs leading-5 text-[#a4aac0]">{detail}</p>
          ) : null}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function WorkspaceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-[#c9bdff] hover:text-white hover:underline"
    >
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </Link>
  );
}

export function WorkspaceMetric({
  href,
  label,
  value,
  detail,
  icon: Icon,
  tone = "violet"
}: {
  href?: string;
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  tone?: "violet" | "blue" | "green" | "amber";
}) {
  const shades = {
    violet: "bg-[#a78bfa]/12 text-[#c9bdff]",
    blue: "bg-[#7ab9fa]/12 text-[#a4cffa]",
    green: "bg-[#70dfb8]/12 text-[#98e6ca]",
    amber: "bg-[#edb870]/12 text-[#f5cf98]"
  };

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-lg",
            shades[tone]
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
        {href ? (
          <ArrowUpRight className="size-3.5 text-[#a4aac0]" aria-hidden="true" />
        ) : null}
      </div>
      <p className="mt-3 font-display text-[1.7rem] leading-none font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-sm font-medium text-[#d7d9e7]">{label}</p>
      {detail ? <p className="mt-1 text-xs leading-5 text-[#a4aac0]">{detail}</p> : null}
    </>
  );

  return href ? (
    <Link
      href={href}
      className={cn(surface, "block p-3.5 transition hover:border-[#62528d] sm:p-4")}
    >
      {content}
    </Link>
  ) : (
    <div className={cn(surface, "p-3.5 sm:p-4")}>{content}</div>
  );
}

const tones = {
  violet: "border-[#a78bfa]/28 bg-[#a78bfa]/12 text-[#d2c5ff]",
  blue: "border-[#7ab9fa]/28 bg-[#7ab9fa]/12 text-[#aed4fa]",
  green: "border-[#70dfb8]/28 bg-[#70dfb8]/12 text-[#a5ecd3]",
  amber: "border-[#edb870]/28 bg-[#edb870]/12 text-[#f8d4a3]",
  neutral: "border-[#a4aac0]/20 bg-[#a4aac0]/9 text-[#c6cadd]"
};

export function WorkspaceStatus({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-4",
        tones[tone]
      )}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function WorkspaceEmpty({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-[#3b3e53] bg-[#111420] p-5">
      <p className="font-semibold text-[#e5e2f2]">{title}</p>
      <p className="mt-1 max-w-xl text-sm leading-6 text-[#a4aac0]">{description}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}

export function WorkspaceNotice({
  message,
  error
}: {
  message?: string;
  error?: string;
}) {
  if (!message && !error) return null;

  return (
    <p
      role={error ? "alert" : "status"}
      className={cn(
        "mt-4 rounded-xl border px-4 py-3 text-sm leading-6",
        error
          ? "border-[#ff9aa3]/25 bg-[#ff9aa3]/8 text-[#ffb2b8]"
          : "border-[#8de2c3]/25 bg-[#8de2c3]/8 text-[#c9f4e5]"
      )}
    >
      {error || message}
    </p>
  );
}

export function displayDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  }).format(new Date(value));
}

export function displayMoney(value: number | string, currency = "CAD", exact = false) {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "CAD";
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: code,
    maximumFractionDigits: exact ? 2 : 0
  }).format(Number(value));
}

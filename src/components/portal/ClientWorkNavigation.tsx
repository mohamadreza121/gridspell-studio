import Link from "next/link";

const sections = [
  { label: "Tasks", href: "/portal/tasks" },
  { label: "Approvals", href: "/portal/approvals" },
  { label: "Proposals", href: "/portal/proposals" }
] as const;

export function ClientWorkNavigation({ current }: { current: (typeof sections)[number]["label"] }) {
  return (
    <nav aria-label="To do sections" className="mt-5 flex flex-wrap gap-1.5 border-b border-[#282c3f] pb-2">
      {sections.map(({ label, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={label === current ? "page" : undefined}
          className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-[#b9bdd2] hover:bg-[#232238] hover:text-white aria-[current=page]:bg-[#2c2443] aria-[current=page]:text-[#e4d9ff]"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

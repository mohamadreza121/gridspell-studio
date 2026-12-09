"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Files,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  MessageSquareText,
  Plus,
  ReceiptText,
  Settings2,
  UsersRound,
  X
} from "lucide-react";
import { signOutAction } from "@/features/auth/actions";
import type { DashboardViewer } from "@/components/layout/DashboardShell";
import styles from "./DashboardShell.module.css";

export type DashboardItem = { label: string; href: string };

const icons = {
  portal: LayoutDashboard,
  admin: LayoutDashboard,
  requests: Inbox,
  leads: Inbox,
  projects: FolderKanban,
  tasks: ListTodo,
  approvals: ClipboardCheck,
  files: Files,
  messages: MessageSquareText,
  communications: MessageSquareText,
  billing: ReceiptText,
  support: CircleHelp,
  clients: UsersRound,
  proposals: ClipboardList,
  invoices: ReceiptText,
  content: BriefcaseBusiness,
  activity: Bell,
  settings: Settings2
};

function selectedItem(path: string, items: readonly DashboardItem[]) {
  return (
    items.find((item) => item.href === path) ??
    items.slice(1).find((item) => path.startsWith(`${item.href}/`))
  );
}

function NavigationLinks({
  items,
  path,
  onNavigate
}: {
  items: readonly DashboardItem[];
  path: string;
  onNavigate?: () => void;
}) {
  const active = selectedItem(path, items);

  return (
    <nav aria-label="Workspace navigation" className="grid gap-1">
      {items.map((item) => {
        const key = item.href.split("/").at(-1) as keyof typeof icons;
        const Icon = icons[key];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={
              active?.href === item.href
                ? path === item.href
                  ? "page"
                  : "location"
                : undefined
            }
            className={styles.navLink}
          >
            <Icon className="size-[17px] shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountControls({ viewer }: { viewer: DashboardViewer }) {
  return (
    <div>
      <div className={styles.profile}>
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#382c56] text-xs font-semibold text-[#e1d6ff]"
        >
          {viewer.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {viewer.fullName || viewer.email || "GridSpell account"}
          </p>
          {viewer.email && viewer.fullName ? (
            <p className="truncate text-xs text-[#a4aac0]">{viewer.email}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-2 text-xs text-[#a4aac0]">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-1.5 px-1 hover:text-white"
        >
          Website <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center gap-1.5 px-1 hover:text-white"
          >
            <LogOut className="size-3" aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function DashboardSidebarNav({
  items,
  viewer
}: {
  items: readonly DashboardItem[];
  viewer: DashboardViewer;
}) {
  const path = usePathname();
  return (
    <>
      <NavigationLinks items={items} path={path} />
      <div className="mt-auto">
        <AccountControls viewer={viewer} />
      </div>
    </>
  );
}

type TopbarProps = {
  items: readonly DashboardItem[];
  viewer: DashboardViewer;
  title: string;
  homeHref: string;
  newRequest: boolean;
};

function Topbar({
  path,
  items,
  viewer,
  title,
  homeHref,
  newRequest
}: TopbarProps & { path: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const current = selectedItem(path, items);
  const Icon = open ? X : Menu;

  return (
    <header
      className={styles.header}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className={styles.crumb}>
        <button
          ref={toggle}
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#303447] text-[#e3def8] lg:hidden"
          aria-expanded={open}
          aria-controls={open ? "mobile-workspace-navigation" : undefined}
          aria-label={open ? "Close workspace navigation" : "Open workspace navigation"}
          onClick={() => setOpen(!open)}
        >
          <Icon className="size-5" aria-hidden="true" />
        </button>
        <Link href={homeHref} className="truncate font-semibold hover:text-[#c9bdff]">
          {title}
        </Link>
        {current ? (
          <>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-[#747a91] sm:block"
              aria-hidden="true"
            />
            <span className="hidden truncate text-[#a4aac0] sm:block">
              {current.label}
            </span>
          </>
        ) : null}
      </div>
      {newRequest && path !== "/portal/requests/new" ? (
        <Link
          href="/portal/requests/new"
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-[#b8a7ff] px-3 text-xs font-bold text-[#17112c] hover:bg-[#d0c4ff]"
        >
          <Plus className="size-4" aria-hidden="true" /> New request
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#302843] text-xs font-semibold text-[#e1d6ff]"
        >
          {viewer.initials}
        </span>
      )}
      {open ? (
        <div id="mobile-workspace-navigation" className={styles.mobilePanel}>
          <NavigationLinks items={items} path={path} onNavigate={() => setOpen(false)} />
          <AccountControls viewer={viewer} />
        </div>
      ) : null}
    </header>
  );
}

export function DashboardTopbar(props: TopbarProps) {
  const path = usePathname();
  return <Topbar key={path} path={path} {...props} />;
}

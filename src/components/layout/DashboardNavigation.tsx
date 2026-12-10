"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Ellipsis,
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

export type DashboardItem = {
  label: string;
  href: string;
  group?: string;
  aliases?: readonly string[];
};

const icons = {
  portal: LayoutDashboard,
  admin: LayoutDashboard,
  requests: Inbox,
  leads: Inbox,
  projects: FolderKanban,
  tasks: ListTodo,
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
  return items.find(({ href, aliases }) =>
    path === href ||
    ((href !== "/admin" && href !== "/portal") && path.startsWith(`${href}/`)) ||
    aliases?.some((alias) => path === alias || path.startsWith(`${alias}/`))
  );
}

function NavigationPending() {
  const { pending } = useLinkStatus();
  return pending ? <span className={styles.pending} aria-hidden="true" /> : null;
}

function NavigationLink({
  item,
  path,
  active,
  onNavigate
}: {
  item: DashboardItem;
  path: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  const [intent, setIntent] = useState(false);
  const key = item.href.split("/").at(-1) as keyof typeof icons;
  const Icon = icons[key];

  return (
    <Link
      href={item.href}
      prefetch={intent && !active ? true : undefined}
      onMouseEnter={() => setIntent(true)}
      onFocus={() => setIntent(true)}
      onClick={onNavigate}
      aria-current={active ? (path === item.href ? "page" : "location") : undefined}
      className={styles.navLink}
    >
      <Icon className="size-[17px] shrink-0" aria-hidden="true" />
      {item.label}
      <NavigationPending />
    </Link>
  );
}

function NavigationLinks({
  items,
  path,
  client,
  mobilePrimary = false,
  onNavigate
}: {
  items: readonly DashboardItem[];
  path: string;
  client: boolean;
  mobilePrimary?: boolean;
  onNavigate?: () => void;
}) {
  const active = selectedItem(path, items);
  const groups = [...new Set(items.map((item) => item.group))];

  return (
    <nav
      aria-label={mobilePrimary ? "Client navigation" : "Workspace navigation"}
      className={mobilePrimary ? styles.mobilePrimary : "grid gap-3"}
    >
      {groups.map((group) => {
        const links = items.filter((item) => item.group === group).map((item) => (
          <NavigationLink
            key={item.href}
            item={item}
            path={path}
            active={active?.href === item.href}
            onNavigate={onNavigate}
          />
        ));

        if (!group) return <div className={styles.navGroup} key="primary">{links}</div>;
        if (client && !onNavigate) {
          const moreActive = active?.group === group;
          return (
            <details key={`${group}-${moreActive}`} open={moreActive}>
              <summary className={`${styles.navLink} ${styles.more}`}>
                <Ellipsis className="size-[17px] shrink-0" aria-hidden="true" />
                {group}
                <ChevronDown className={styles.chevron} aria-hidden="true" />
              </summary>
              <div className={styles.moreLinks}>{links}</div>
            </details>
          );
        }
        return (
          <div className={styles.navGroup} key={group}>
            {!client ? <p className={styles.groupLabel}>{group}</p> : null}
            {links}
          </div>
        );
      })}
    </nav>
  );
}

function AccountControls({ viewer }: { viewer: DashboardViewer }) {
  return (
    <div>
      <div className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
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
        <Link href="/" prefetch={false} className="inline-flex min-h-10 items-center gap-1.5 px-1 hover:text-white">
          Website <ArrowUpRight className="size-3" aria-hidden="true" />
        </Link>
        <form action={signOutAction}>
          <button type="submit" className="inline-flex min-h-10 items-center gap-1.5 px-1 hover:text-white">
            <LogOut className="size-3" aria-hidden="true" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function DashboardSidebarNav({
  items,
  viewer,
  client
}: {
  items: readonly DashboardItem[];
  viewer: DashboardViewer;
  client: boolean;
}) {
  const path = usePathname();
  return (
    <>
      <NavigationLinks items={items} path={path} client={client} />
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
  client: boolean;
};

function Topbar({
  path,
  items,
  viewer,
  title,
  homeHref,
  newRequest,
  client
}: TopbarProps & { path: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const current = selectedItem(path, items);
  const Icon = open ? X : client ? Ellipsis : Menu;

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
      <div className={styles.headerRow}>
        <div className={styles.crumb}>
          <button
            ref={toggle}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls={open ? "mobile-workspace-navigation" : undefined}
            aria-label={open ? "Close workspace menu" : client ? "More and account" : "Open workspace navigation"}
            onClick={() => setOpen(!open)}
          >
            <Icon className="size-5" aria-hidden="true" />
          </button>
          <Link href={homeHref} className="truncate font-semibold hover:text-[#d0c4ff]">
            {title}
          </Link>
          {current && current.href !== homeHref ? (
            <span className={styles.currentPage}>
              <ChevronRight className="size-3.5 shrink-0 text-[#747a91]" aria-hidden="true" />
              {current.label}
            </span>
          ) : null}
        </div>
        {newRequest && path !== "/portal" && path !== "/portal/requests/new" ? (
          <Link href="/portal/requests/new" prefetch={false} className={styles.newRequest}>
            <Plus className="size-4" aria-hidden="true" /> New request
          </Link>
        ) : (
          <span className={styles.avatar} aria-hidden="true">{viewer.initials}</span>
        )}
      </div>
      {client ? (
        <NavigationLinks
          items={items.filter((item) => !item.group)}
          path={path}
          client
          mobilePrimary
          onNavigate={() => setOpen(false)}
        />
      ) : null}
      {open ? (
        <div id="mobile-workspace-navigation" className={styles.mobilePanel}>
          <NavigationLinks
            items={client ? items.filter((item) => item.group) : items}
            path={path}
            client={client}
            onNavigate={() => setOpen(false)}
          />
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

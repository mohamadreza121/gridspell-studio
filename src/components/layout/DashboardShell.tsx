import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import {
  DashboardSidebarNav,
  DashboardTopbar,
  type DashboardItem
} from "@/components/layout/DashboardNavigation";
import styles from "./DashboardShell.module.css";

export type DashboardViewer = {
  fullName: string | null;
  email: string | null;
  initials: string;
  workspaceLabel?: string | null;
};

export function DashboardShell({
  title,
  navigation,
  viewer,
  homeHref = "/portal",
  newRequest = false,
  children
}: {
  title: string;
  navigation: readonly DashboardItem[];
  viewer: DashboardViewer;
  homeHref?: string;
  newRequest?: boolean;
  children: ReactNode;
}) {
  return (
    <div data-gridspell-workspace className={styles.shell}>
      <a href="#workspace-content" className="skip-link">
        Skip to workspace content
      </a>
      <aside className={styles.sidebar}>
        <div className="pl-1">
          <Logo />
        </div>
        {viewer.workspaceLabel ? (
          <div className="rounded-lg border border-[#282c3f] bg-[#191c2b] px-3 py-2">
            <p className="truncate text-sm font-semibold" title={viewer.workspaceLabel}>
              {viewer.workspaceLabel}
            </p>
          </div>
        ) : null}
        <DashboardSidebarNav items={navigation} viewer={viewer} />
      </aside>
      <div className="min-w-0">
        <DashboardTopbar
          items={navigation}
          viewer={viewer}
          title={title}
          homeHref={homeHref}
          newRequest={newRequest}
        />
        <main id="workspace-content" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}

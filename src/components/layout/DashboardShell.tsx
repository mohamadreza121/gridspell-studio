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
  const client = homeHref === "/portal";

  return (
    <div data-gridspell-workspace={client ? "client" : "studio"} className={styles.shell}>
      <a href="#workspace-content" className="skip-link">
        Skip to workspace content
      </a>
      <aside className={styles.sidebar}>
        <div className="pl-1">
          <Logo />
        </div>
        {viewer.workspaceLabel ? (
          <div className={styles.workspaceLabel}>
            <p className="truncate text-sm font-semibold" title={viewer.workspaceLabel}>
              {viewer.workspaceLabel}
            </p>
          </div>
        ) : null}
        <DashboardSidebarNav items={navigation} viewer={viewer} client={client} />
      </aside>
      <div className="min-w-0">
        <DashboardTopbar
          items={navigation}
          viewer={viewer}
          title={title}
          homeHref={homeHref}
          newRequest={newRequest}
          client={client}
        />
        <main id="workspace-content" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, RotateCcw, X } from "lucide-react";

import { ActionLink } from "@/components/ui/ActionControl";
import { type Dashboard, dashboardBrief } from "@/config/dashboards";
import { Orbit, Tide } from "./Sales";
import { Relay, Depot } from "./Operations";
import { Maison, Phase } from "./Planning";
import styles from "./Demo.module.css";

const views = {
  sales: Orbit,
  "field-service": Relay,
  inventory: Depot,
  orders: Tide,
  bookings: Maison,
  projects: Phase
};

export function DashboardDemo({ entry, embedded = false }: { entry: Dashboard; embedded?: boolean }) {
  const [version, setVersion] = useState(0);
  const Root = embedded ? "div" : "main";
  const View = views[entry.slug];
  return (
    <Root className={styles.demo}>
      <header className={styles.toolbar}>
        {embedded ? (
          <form method="dialog">
            <button type="submit" aria-label="Close demo" autoFocus>
              <X size={16} /> Close
            </button>
          </form>
        ) : (
          <Link href={`/dashboards#${entry.slug}`}>
            <ArrowLeft size={16} /> All dashboards
          </Link>
        )}
        <div>
          <span>Sample data</span>
          <button type="button" onClick={() => setVersion((v) => v + 1)} aria-label="Reset demo">
            <RotateCcw size={15} />
            <span>Reset demo</span>
          </button>
        </div>
        <ActionLink className="min-h-10 px-4 text-xs" href={dashboardBrief(entry)}>
          Use this design <ArrowUpRight size={14} />
        </ActionLink>
      </header>
      <div className={styles.canvas} data-design={entry.slug}>
        <div className={styles.frame}>
          <View key={entry.slug + version} />
        </div>
      </div>
    </Root>
  );
}

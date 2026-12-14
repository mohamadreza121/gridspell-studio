"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Dashboard } from "@/config/dashboards";
import styles from "./HomeShowcases.module.css";

const Demo = dynamic(() => import("@/components/dashboards/DashboardDemo").then((m) => m.DashboardDemo), {
  loading: () => (
    <form method="dialog" className={styles.loading}>
      <button>Close</button>
      <span role="status">Opening dashboard…</span>
    </form>
  )
});

export function DashboardLink({ entry, children }: { entry: Dashboard; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <Link
        data-palette={entry.slug}
        href={`/dashboards/${entry.slug}`}
        prefetch={false}
        className={styles.preview}
        aria-label={`Try ${entry.name} — ${entry.title}`}
        aria-haspopup="dialog"
        onNavigate={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </Link>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className={styles.dialog}
            aria-label={`${entry.name} demo`}
            onClose={() => setOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) event.currentTarget.close();
            }}
          >
            <Demo entry={entry} embedded />
          </dialog>,
          document.body
        )}
    </>
  );
}

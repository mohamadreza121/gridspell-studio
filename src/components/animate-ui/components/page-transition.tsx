"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./page-transition.css";

function isClientPortal(path: string) {
  return path === "/portal" || path.startsWith("/portal/");
}

// A bands transition for the App Router. Keep the routed tree mounted as-is:
// no navigation interception, duplicate layouts or changes to scroll restoration.
export function PageTransition({
  children,
  effect
}: {
  children: ReactNode;
  effect: "bands";
}) {
  const path = usePathname();
  const current = useRef(path);
  const curtain = useRef<HTMLDivElement>(null);
  const commit = useRef<((from: string, to: string) => void) | null>(null);

  useLayoutEffect(() => {
    const node = curtain.current!;
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lightweight = window.matchMedia("(max-width: 1023px), (pointer: coarse)");
    let timer: number;
    let transition: ViewTransition | undefined;
    let sequence = 0;
    let pending: { arrived: boolean; covered: boolean } | null = null;

    function clear() {
      sequence++;
      pending = null;
      window.clearTimeout(timer);
      transition?.skipTransition();
      transition = undefined;
      delete root.dataset.spellCover;
      delete node.dataset.phase;
      delete node.dataset.reverse;
    }

    function reveal() {
      window.clearTimeout(timer);
      node.dataset.phase = "reveal";
      timer = window.setTimeout(clear, 550);
    }

    function start(event: Event) {
      const { href, type } = (event as CustomEvent<{ href: string; type: string }>)
        .detail;
      const to = new URL(href, location.href);
      if (document.hidden || isClientPortal(current.current) || isClientPortal(to.pathname)) {
        clear();
        return;
      }
      if (
        to.origin !== location.origin ||
        to.pathname === current.current ||
        motion.matches
      )
        return;
      clear();
      const id = sequence;
      const reverse = type === "traverse";
      if (reverse) node.dataset.reverse = "true";
      const trip = { arrived: false, covered: false };
      pending = trip;
      const cover = () => {
        if (sequence === id) node.dataset.phase = "cover";
      };
      const ready = () => {
        if (sequence !== id) return;
        transition = undefined;
        delete root.dataset.spellCover;
        trip.covered = true;
        if (trip.arrived) reveal();
      };

      // A slow or skipped snapshot can outlive the router commit. If the
      // destination is already here, finish with the regular CSS reveal.
      const cancel = () => {
        if (sequence !== id) return;
        clear();
        if (trip.arrived && !document.hidden && !motion.matches) {
          if (reverse) node.dataset.reverse = "true";
          reveal();
        }
      };
      timer = window.setTimeout(cancel, 800);

      // On touch devices keep the current page live until the router commits.
      // The CSS bands can reveal the new route without a full viewport snapshot.
      if (lightweight.matches || !document.startViewTransition) {
        cover();
        ready();
        return;
      }

      root.dataset.spellCover = reverse ? "back" : "next";
      try {
        transition = document.startViewTransition(cover);
      } catch {
        clear();
        return;
      }
      // A skipped snapshot rejects ready independently of finished, even when
      // the route change succeeds. Release the curtain on either kind of failure.
      transition.ready.catch(cancel);
      transition.finished.then(ready, cancel);
    }

    function onCommit(from: string, to: string) {
      // Redirects and browser history may commit without a matching start event.
      if (document.hidden || isClientPortal(from) || isClientPortal(to)) {
        clear();
        return;
      }
      if (motion.matches) return;
      if (pending) {
        pending.arrived = true;
        if (!pending.covered) return;
      }
      // Redirects without a router-start event still get the reveal.
      reveal();
    }

    function onVisibilityChange() {
      if (document.hidden) clear();
    }

    commit.current = onCommit;
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("gridspell:navigate", start);
    window.addEventListener("pagehide", clear);
    motion.addEventListener("change", clear);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("gridspell:navigate", start);
      window.removeEventListener("pagehide", clear);
      motion.removeEventListener("change", clear);
      clear();
      commit.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    if (path === current.current) return;
    const previous = current.current;
    current.current = path;
    commit.current?.(previous, path);
  }, [path]);

  return (
    <>
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        className="spell-transition"
        data-effect={effect}
      >
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </>
  );
}

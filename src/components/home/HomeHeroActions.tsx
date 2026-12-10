"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent } from "react";

import { ActionLink } from "@/components/ui/ActionControl";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import styles from "./HomeStory.module.css";

export function HomeHeroActions() {
  const magnetic = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const x = useSpring(offsetX, { stiffness: 330, damping: 24 });
  const y = useSpring(offsetY, { stiffness: 330, damping: 24 });

  function moveLabel(event: PointerEvent<HTMLAnchorElement>) {
    if (!magnetic || event.pointerType !== "mouse") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    offsetX.set(12 * ((event.clientX - left) / width - 0.5));
    offsetY.set(8 * ((event.clientY - top) / height - 0.5));
  }

  function resetLabel() {
    offsetX.set(0);
    offsetY.set(0);
  }

  return (
    <div className={styles.heroActions}>
      <ActionLink
        href="/start-project"
        className="min-h-14 motion-reduce:hover:translate-y-0"
        onPointerMove={moveLabel}
        onPointerLeave={resetLabel}
        onPointerCancel={resetLabel}
      >
        <motion.span className="inline-flex items-center gap-2" style={{ x: magnetic ? x : 0, y: magnetic ? y : 0 }}>
          Start a project <ArrowUpRight size={16} aria-hidden="true" />
        </motion.span>
      </ActionLink>
      <Link href="#websites" className={styles.textLink}>
        Explore what we build <ArrowDown size={16} aria-hidden="true" />
      </Link>
    </div>
  );
}

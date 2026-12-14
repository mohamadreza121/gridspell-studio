"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useHydrated, useMediaQuery } from "@/hooks/useMediaQuery";
import styles from "./HomeStory.module.css";

export type CarouselEntry = {
  title: string;
  category: string;
  description: string;
  href: string;
  hostname: string;
  action: string;
  image: string;
  alt: string;
};

const scrollDistancePerSlide = 175;
const desktopQuery = "(min-width: 1024px) and (min-height: 720px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function HomeWorkCarousel({ entries, firstDemo }: { entries: CarouselEntry[]; firstDemo: number }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLLIElement | null)[]>([]);
  const measureRef = useRef({ step: 0, start: 0 });
  const desktop = useMediaQuery(desktopQuery);
  const [active, setActive] = useState(0);
  const enhanced = useHydrated();
  const distance = scrollDistancePerSlide * (entries.length - 1);

  useEffect(() => {
    const track = trackRef.current;
    const dock = dockRef.current;
    const viewport = viewportRef.current;
    if (!track || !dock || !viewport) return;

    let frame = 0;
    let needsMeasure = true;

    function sync() {
      frame = 0;
      if (!track || !dock || !viewport) return;

      if (needsMeasure) {
        const [first, second] = slideRefs.current;
        measureRef.current = {
          step: first && second ? second.offsetLeft - first.offsetLeft : 0,
          start: track.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(dock).top) || 0)
        };
        needsMeasure = false;
      }

      const { step, start } = measureRef.current;
      if (desktop) {
        const progress = Math.min(1, Math.max(0, (window.scrollY - start) / distance));
        viewport.scrollLeft = progress * step * (entries.length - 1);
      }

      if (step > 0) setActive(Math.min(entries.length - 1, Math.round(viewport.scrollLeft / step)));
    }

    function queueSync() {
      if (!frame) frame = requestAnimationFrame(sync);
    }

    function remeasure() {
      needsMeasure = true;
      queueSync();
    }

    const observer = new ResizeObserver(remeasure);
    observer.observe(track);
    observer.observe(viewport);
    observer.observe(document.documentElement);
    viewport.addEventListener("scroll", queueSync, { passive: true });
    if (desktop) window.addEventListener("scroll", queueSync, { passive: true });
    sync();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      viewport.removeEventListener("scroll", queueSync);
      window.removeEventListener("scroll", queueSync);
    };
  }, [desktop, distance, entries.length]);

  function select(index: number) {
    const next = Math.min(entries.length - 1, Math.max(0, index));
    const { step, start } = measureRef.current;
    if (!step) return;
    if (desktop) {
      window.scrollTo({ top: start + next * scrollDistancePerSlide, behavior: "instant" });
    } else {
      const viewport = viewportRef.current;
      const dock = dockRef.current;
      viewport?.scrollTo({ left: next * step, behavior: "instant" });
      if (viewport && dock && viewport.getBoundingClientRect().top > window.innerHeight * .6) {
        const { top, height } = dock.getBoundingClientRect();
        const visibleTop = Math.max(80, (window.innerHeight - height) / 2);
        window.scrollBy({ top: top - visibleTop, behavior: "instant" });
      }
    }
    setActive(next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const destinations: Record<string, number> = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: entries.length - 1
    };
    const targetIndex = destinations[event.key];
    if (targetIndex === undefined) return;
    event.preventDefault();
    select(targetIndex);
    if (event.target !== event.currentTarget) {
      slideRefs.current[Math.min(entries.length - 1, Math.max(0, targetIndex))]
        ?.querySelector("a")
        ?.focus({ preventScroll: true });
    }
  }

  function onSlideFocus(event: FocusEvent<HTMLDivElement>) {
    const slide = (event.target as HTMLElement).closest<HTMLElement>("[data-carousel-index]");
    if (slide) select(Number(slide.dataset.carouselIndex));
  }

  return (
    <div
      ref={trackRef}
      className={styles.carouselTrack}
      data-scroll-driven={desktop}
    >
      <div ref={dockRef} className={styles.carouselDock}>
        <nav aria-label="Website showcase controls" className={styles.carouselControls} aria-hidden={!enhanced}>
          <div className={styles.carouselGroups}>
            <button type="button" aria-pressed={active < firstDemo} onClick={() => select(0)}>Case studies</button>
            <button type="button" aria-pressed={active >= firstDemo} onClick={() => select(firstDemo)}>Landing pages</button>
          </div>
          <div className={styles.carouselArrows}>
            <output aria-live="off" aria-label={`Showing ${entries[active].title}, ${active + 1} of ${entries.length}`}>
              {String(active + 1).padStart(2, "0")} / {entries.length}
            </output>
            <button type="button" aria-label="Previous website" aria-disabled={active === 0} onClick={() => select(active - 1)}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next website" aria-disabled={active === entries.length - 1} onClick={() => select(active + 1)}>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </nav>

        <div
          ref={viewportRef}
          className={styles.carouselViewport}
          role="region"
          aria-label="Website showcase"
          tabIndex={0}
          onFocusCapture={onSlideFocus}
          onKeyDown={onKeyDown}
        >
          <ul className={styles.carouselStrip}>
            {entries.map((entry, index) => (
              <li
                key={entry.href}
                ref={(slide) => { slideRefs.current[index] = slide; }}
                className={styles.carouselSlide}
                data-carousel-index={index}
              >
                <Link href={entry.href} prefetch={false} className={styles.websiteLink} aria-label={`${entry.action} for ${entry.title}`}>
                  <div className={styles.websiteMedia}>
                    <div className={styles.browserChrome} aria-hidden="true">
                      <span className={styles.browserDots}><i /><i /><i /></span>
                      <span>{entry.hostname}</span>
                    </div>
                    <div className={styles.browserImage}>
                      <Image src={entry.image} alt={entry.alt} fill sizes="(max-width: 639px) 86vw, (max-width: 1500px) 71vw, 1160px" />
                    </div>
                  </div>
                  <div className={styles.siteLabel}>
                    <span>{entry.category}</span>
                    <span>{entry.action} <ArrowUpRight size={14} aria-hidden="true" /></span>
                  </div>
                  <h3>{entry.title}</h3>
                </Link>
                <p>{entry.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {desktop ? <div aria-hidden="true" style={{ height: distance }} /> : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Flower2,
  Layers,
  Orbit,
  RadioTower,
  Waves
} from "lucide-react";
import { ActionLink } from "@/components/ui/ActionControl";
import { dashboards, dashboardBrief, type Dashboard } from "@/config/dashboards";
import { DashboardArt } from "./DashboardArt";
import styles from "./Gallery.module.css";

const groups = ["All", ...new Set(dashboards.map((d) => d.group))];

const symbols = {
  sales: Orbit,
  "field-service": RadioTower,
  bookings: Flower2,
  inventory: Boxes,
  orders: Waves,
  projects: Layers
};

function Preview({ entry, featured = false }: { entry: Dashboard; featured?: boolean }) {
  return (
    <Image
      src={`/images/dashboards/${entry.slug}.webp`}
      fill
      alt={entry.alt}
      sizes="(max-width: 800px) 92vw, (max-width: 1560px) 48vw, 750px"
      unoptimized
      loading={featured ? "eager" : "lazy"}
    />
  );
}

function GalleryHero() {
  const [index, setIndex] = useState(0);
  const entry = dashboards[index];
  const Icon = symbols[entry.slug];
  return (
    <section className={styles.hero} data-palette={entry.slug}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Icon size={19} aria-hidden="true" /> {entry.title}
        </p>
        <h1>
          Dashboard
          <br />
          <span>gallery.</span>
        </h1>
        <p className={styles.copy}>
          We build dashboards around the way your team works. Try six examples with sample data, then pick a
          design for your project.
        </p>
        <div className={styles.actions}>
          <ActionLink href={`/dashboards/${entry.slug}`} className={styles.try}>
            Try {entry.name} <ArrowUpRight size={16} />
          </ActionLink>
          <Link href="#gallery">
            Explore dashboards <ArrowDown size={16} />
          </Link>
        </div>
      </div>
      <div className={styles.showcase} role="group" aria-label="Featured dashboard previews">
        <div className={styles.glow}>
          <DashboardArt slug={entry.slug} />
          <Link
            href={`/dashboards/${entry.slug}`}
            className={styles.feature}
            aria-label={`Try ${entry.name} demo`}
          >
            <div key={entry.slug}>
              <Preview entry={entry} featured />
            </div>
          </Link>
        </div>
        <div className={styles.controls}>
          <Link href={`/dashboards/${entry.slug}`} aria-live="polite">
            {entry.name} · {entry.title} <ArrowUpRight size={16} />
          </Link>
          <div className={styles.steps}>
            {dashboards.map((item, i) => (
              <button
                key={item.slug}
                aria-label={`Show ${item.name}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button
            onClick={() => setIndex((index + dashboards.length - 1) % dashboards.length)}
            aria-label="Previous preview"
          >
            <ArrowLeft size={18} />
          </button>
          <button onClick={() => setIndex((index + 1) % dashboards.length)} aria-label="Next preview">
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function Gallery() {
  const [filter, setFilter] = useState("All");
  const entries = dashboards.filter((entry) => filter === "All" || entry.group === filter);
  return (
    <main className={styles.page}>
      <GalleryHero />
      <section id="gallery" className={styles.gallery} aria-label="Dashboard demos">
        <div className={styles.filters} role="group" aria-label="Filter by team">
          {groups.map((group) => (
            <button key={group} aria-pressed={group === filter} onClick={() => setFilter(group)}>
              {group}
            </button>
          ))}
          <span role="status">{entries.length} demos</span>
        </div>
        <div className={styles.grid}>
          {entries.map((entry) => (
            <article key={entry.slug} id={entry.slug} data-palette={entry.slug}>
              <div className={styles.glow}>
                <DashboardArt slug={entry.slug} />
                <Link
                  href={`/dashboards/${entry.slug}`}
                  aria-label={`Open ${entry.name} dashboard`}
                  className={styles.preview}
                >
                  <Preview entry={entry} />
                </Link>
              </div>
              <p className={styles.meta}>
                {entry.name} <span>/</span> {entry.look}
              </p>
              <h2>{entry.title}</h2>
              <p className={styles.copy}>{entry.description}</p>
              <div className={styles.links}>
                <Link href={`/dashboards/${entry.slug}`}>
                  Open demo <ArrowUpRight size={17} />
                </Link>
                <Link href={dashboardBrief(entry)}>
                  Use this design <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.close}>
        <div>
          <p className={styles.eyebrow}>Custom dashboards</p>
          <h2>Have a different workflow?</h2>
          <p className={styles.copy}>
            Tell us what your team tracks, which tools you use and what you want to do in one place.
          </p>
        </div>
        <ActionLink href={dashboardBrief()}>
          Start a project <ArrowUpRight size={17} />
        </ActionLink>
      </section>
    </main>
  );
}

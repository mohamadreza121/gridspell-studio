import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";

import { DashboardArt } from "@/components/dashboards/DashboardArt";
import { LandingArt } from "@/components/landing-pages/LandingArt";
import { landingDesigns } from "@/components/landing-pages/designs";
import { dashboards, dashboardBrief } from "@/config/dashboards";
import { featuredProjects } from "@/config/work";
import gallery from "@/components/gallery/Gallery.module.css";
import { DashboardLink } from "./DashboardLink";
import story from "./HomeStory.module.css";
import styles from "./HomeShowcases.module.css";

const picks = ["event-launch", "beauty-booking", "ecommerce-drop"];
const demos = landingDesigns.filter((design) => design.demoHref);
const featured = demos
  .filter(({ slug }) => picks.includes(slug))
  .sort((a, b) => picks.indexOf(a.slug) - picks.indexOf(b.slug));
const more = demos.filter(({ slug }) => !picks.includes(slug));
const caseStudies = featuredProjects.filter(({ slug }) => slug !== "gridspell-studio");

function Website({ design, showArt = false }: { design: (typeof demos)[number]; showArt?: boolean }) {
  if (!design.demoHref) return null;
  return (
    <Link
      className={styles.preview}
      style={design.colors}
      data-palette={design.slug}
      href={design.demoHref}
      prefetch={false}
      aria-label={`Open ${design.name} demo — ${design.category}`}
    >
      <div className={gallery.glow}>
        {showArt && <LandingArt slug={design.slug} />}
        <Image
          src={`/landing-page-screenshots/${design.slug}.jpg`}
          width={1440}
          height={960}
          unoptimized
          alt=""
        />
      </div>
      <div className={styles.label}>
        <h3>{design.name}</h3>
        <span>{design.category}</span>
        <ArrowUpRight aria-hidden="true" size={19} />
      </div>
    </Link>
  );
}

export function WebsiteShowcase() {
  return (
    <div role="region" aria-label="Website showcase" className={styles.showcase}>
      <div className={styles.spread}>
        {featured.map((design) => (
          <Website key={design.slug} design={design} showArt />
        ))}
      </div>
      <div className={styles.directory}>
        <details>
          <summary>
            <Plus aria-hidden="true" size={18} />
            <span>Show {more.length} more designs</span>
            <span>Show fewer designs</span>
          </summary>
          <div className={styles.tiles}>
            {more.map((design) => (
              <Website key={design.slug} design={design} />
            ))}
          </div>
        </details>
        <Link href="/landing-pages" className={story.textLink}>
          Explore landing page catalog <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.caseHeading}>
        <h3>Case studies</h3>
        <Link href="/work" className={story.textLink}>
          View selected work <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.cases}>
        {caseStudies.map((project) => (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            prefetch={false}
            aria-label={`Read case study for ${project.title}`}
          >
            {project.previewImage && (
              <Image src={project.previewImage} alt="" sizes="112px" width={160} height={90} />
            )}
            {project.title}
            <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        ))}
      </div>
    </div>
  );
}

export function DashboardShowcase() {
  return (
    <div className={styles.showcase}>
      <div
        role="group"
        aria-label="Dashboard examples"
        className={`${gallery.collection} ${styles.tiles} ${styles.dashboards}`}
      >
        {dashboards.map((entry) => (
          <DashboardLink key={entry.slug} entry={entry}>
            <div className={gallery.glow}>
              <DashboardArt slug={entry.slug} />
              <Image
                alt={entry.alt}
                src={`/images/dashboards/${entry.slug}.webp`}
                width={1200}
                height={entry.previewHeight}
                unoptimized
              />
            </div>
            <div className={styles.label}>
              <h3>{entry.name}</h3>
              <span>{entry.title}</span>
              <ArrowUpRight aria-hidden="true" size={19} />
            </div>
            <p>{entry.description}</p>
          </DashboardLink>
        ))}
      </div>
      <div className={styles.links}>
        <Link href="/dashboards" className={story.textLink}>
          Explore all dashboards <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        <Link href={dashboardBrief()} className={story.textLink}>
          Discuss a dashboard <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

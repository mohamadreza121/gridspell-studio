import { MonthlyServices } from "@/components/services/MonthlyServices";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

import { ActionLink } from "@/components/ui/ActionControl";
import { HomeBookingDemo } from "./HomeBookingDemo";
import { WebsiteShowcase, DashboardShowcase } from "./HomeShowcases";
import { HomeHeroActions } from "./HomeHeroActions";
import styles from "./HomeStory.module.css";

function GridSpellG() {
  return (
    <svg viewBox="0 0 1000 1000" className={styles.heroMark} fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="home-mark-gradient" x1="180" y1="170" x2="835" y2="810" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9D87FF" />
          <stop offset="38%" stopColor="#7C5CFF" />
          <stop offset="72%" stopColor="#67AEFF" />
          <stop offset="100%" stopColor="#29D6FF" />
        </linearGradient>
        <filter id="home-mark-glow" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="10" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#home-mark-glow)" stroke="url(#home-mark-gradient)" strokeWidth="150" strokeLinecap="round">
        <path d="M770 308 C704 243 613 208 500 208 C337 208 208 337 208 500 C208 663 337 792 500 792 C634 792 748 705 786 584" />
        <path d="M580 560 H792" />
      </g>
    </svg>
  );
}

const heroProjects = [
  {
    href: "/work/desa-foam-insulation",
    image: "/images/work/selected-work/desa-foam-insulation.jpg",
    label: "DESA Foam Insulation website"
  },
  {
    href: "/demo/event-launch",
    image: "/landing-page-screenshots/event-launch.jpg",
    label: "Signal Live event landing page"
  },
  {
    href: "/dashboards/sales",
    image: "/images/dashboards/sales.webp",
    label: "Orbit sales dashboard"
  }
];

function ProjectStack() {
  return (
    <div className={styles.stack} role="group" aria-label="Featured projects">
      {heroProjects.map(({ href, image, label }) => (
        <Link key={href} href={href} prefetch={false}>
          <Image src={image} alt={label} fill loading="eager" sizes="(max-width: 799px) 55vw, (max-width: 1600px) 28vw, 440px" />
        </Link>
      ))}
    </div>
  );
}

export function HomeExperience() {
  return (
    <div className={styles.story}>
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.backdropViewport}>
          <div className={styles.heroField} />
          <GridSpellG />
        </div>
      </div>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={`${styles.wrap} ${styles.heroLayout}`}>
          <div>
            <h1 id="home-title">Websites that sell.<br /><span>Tools that work.</span></h1>
            <p className={styles.heroSummary}>We design and build websites, business dashboards, and custom web apps.</p>
            <HomeHeroActions />
          </div>
          <ProjectStack />
        </div>
      </section>

      <section id="websites" className={styles.chapter} aria-labelledby="websites-title">
        <div className={styles.wrap}>
          <div className={styles.chapterIntro}>
            <div>
              <h2 id="websites-title">Bring customers in.</h2>
            </div>
            <p>
              Visit two websites we’ve built, then explore landing pages for bookings, product launches and events.
              <br />
              <Link href="#dashboards" className={styles.textLink}>
                Skip to dashboards <ArrowDown size={16} aria-hidden="true" />
              </Link>
            </p>
          </div>
          <WebsiteShowcase />
        </div>
      </section>

      <section id="dashboards" className={styles.chapter} data-story-panel aria-labelledby="dashboards-title">
        <div className={styles.wrap}>
          <div className={styles.chapterIntro}>
            <div>
              <h2 id="dashboards-title">See what needs attention.</h2>
            </div>
            <p>Open a dashboard and try the work your team does every day. Close a deal, dispatch a crew or book a session using sample data.</p>
          </div>
          <DashboardShowcase />
        </div>
      </section>

      <section id="web-apps" className={styles.chapter} data-story-panel aria-labelledby="web-apps-title">
        <div className={styles.wrap}>
          <div className={styles.split}>
            <div className={styles.splitIntro}>
              <h2 id="web-apps-title">Connect the workflow.</h2>
              <p>We build the software behind the screen, from booking and intake to user accounts, databases, and automated follow-ups.</p>
              <Link href="/services/online-booking" className={styles.textLink}>Try online booking <ArrowUpRight size={16} aria-hidden="true" /></Link>
              <Link href="/services/full-stack-apps" className={styles.textLink}>Explore custom web development <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <HomeBookingDemo />
          </div>
        </div>
      </section>

      <section id="monthly-services" className={styles.chapter} data-story-panel aria-labelledby="monthly-title">
        <div className={styles.wrap}>
          <div className={styles.chapterIntro}>
            <div><h2 id="monthly-title">After launch.</h2></div>
            <p>Pick the monthly services you need. See what we’d work on and how much it would cost.</p>
          </div>
          <MonthlyServices compact />
        </div>
      </section>

      <section id="start" className={styles.chapter} data-story-panel aria-labelledby="start-title">
        <div className={styles.wrap}>
          <div className={styles.split}>
            <div className={styles.splitIntro}>
              <h2 id="start-title">Send us your brief.</h2>
              <p>Create an account, open <strong>New request</strong>, and tell us what you need. You can follow our reply in the same request thread.</p>
              <div className={styles.startActions}>
                <ActionLink href="/start-project">Send your project brief <ArrowUpRight size={16} aria-hidden="true" /></ActionLink>
                <Link href="/portal/requests/new" className={styles.textLink}>Open a portal request <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            </div>
            <figure className={styles.portalFigure}>
              <picture>
                <source media="(max-width: 639px)" srcSet="/images/portal-tour/new-request-mobile.webp" />
                <Image
                  src="/images/portal-tour/new-request-desktop.webp"
                  width={1280}
                  height={790}
                  alt="The GridSpell client portal with the New project request form open"
                  unoptimized
                />
              </picture>
              <figcaption>New project request in the GridSpell client portal</figcaption>
            </figure>
          </div>
        </div>
      </section>
    </div>
  );
}

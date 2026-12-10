import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ActionLink } from "@/components/ui/ActionControl";
import { HomeBookingDemo } from "./HomeBookingDemo";
import { HomeDashboardGallery } from "./HomeDashboardGallery";
import { HomeHeroActions } from "./HomeHeroActions";
import styles from "./HomeStory.module.css";

const websites = [
  {
    title: "DESA Foam Insulation",
    description: "A business website that helps homeowners find the right insulation service and request a quote.",
    type: "Business website",
    action: "Read case study",
    href: "/work/desa-foam-insulation",
    image: "/images/work/desa-foam-insulation-home.webp",
    alt: "DESA Foam Insulation homepage",
    width: 1890,
    height: 867,
    sizes: "(max-width: 959px) 92vw, 38vw"
  },
  {
    title: "Casa Ember",
    description: "A restaurant landing page built around the menu and reservations.",
    type: "Restaurant",
    action: "Open live demo",
    href: "/demo/restaurant-local",
    image: "/landing-page-screenshots/restaurant-local.jpg",
    alt: "Casa Ember restaurant landing page",
    width: 1440,
    height: 900,
    sizes: "(max-width: 639px) 92vw, (max-width: 959px) 44vw, 28vw"
  },
  {
    title: "PULSE DRIP",
    description: "A product launch page that gives a new collection the spotlight.",
    type: "E-commerce",
    action: "Open live demo",
    href: "/demo/ecommerce-drop",
    image: "/landing-page-screenshots/ecommerce-drop.jpg",
    alt: "PULSE DRIP e-commerce landing page",
    width: 1440,
    height: 900,
    sizes: "(max-width: 639px) 92vw, (max-width: 959px) 44vw, 28vw"
  }
];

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

export function HomeExperience() {
  return (
    <div className={styles.story}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroField} aria-hidden="true" />
        <GridSpellG />
        <div className={styles.wrap}>
          <p className={styles.kicker}>Full-stack web development</p>
          <h1 id="home-title">Websites that sell.<br /><span>Tools that work.</span></h1>
          <p className={styles.heroSummary}>We design and build websites, business dashboards, and custom web apps.</p>
          <HomeHeroActions />
        </div>
      </section>

      <section id="websites" className={styles.chapter} aria-labelledby="websites-title">
        <div className={styles.wrap}>
          <div className={styles.chapterIntro}>
            <div>
              <p className={styles.kicker}>Websites &amp; landing pages</p>
              <h2 id="websites-title">Bring customers in.</h2>
            </div>
            <p>From a business website to a focused launch page, we build around what your customers need to see and what you want them to do next.</p>
          </div>
          <ul className={styles.websiteGallery}>
            {websites.map((site) => (
              <li key={site.href}>
                <Link href={site.href} className={styles.websiteLink}>
                  <div className={styles.websiteMedia}>
                    <Image src={site.image} alt={site.alt} width={site.width} height={site.height} sizes={site.sizes} />
                  </div>
                  <div className={styles.siteLabel}>
                    <span>{site.type}</span>
                    <span>{site.action} <ArrowUpRight size={14} aria-hidden="true" /></span>
                  </div>
                  <h3>{site.title}</h3>
                </Link>
                <p>{site.description}</p>
              </li>
            ))}
          </ul>
          <div className={styles.catalogLinks}>
            <Link href="/landing-pages" className={styles.textLink}>Explore landing page catalog <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link href="/work" className={styles.textLink}>View selected work <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section id="dashboards" className={styles.chapter} aria-labelledby="dashboards-title">
        <div className={styles.wrap}>
          <div className={styles.chapterIntro}>
            <div>
              <p className={styles.kicker}>Business dashboards &amp; portals</p>
              <h2 id="dashboards-title">See what needs attention.</h2>
            </div>
            <p>Give your team one place to track work, make decisions, and act on the numbers. Try three examples to see how a dashboard changes with the job.</p>
          </div>
          <HomeDashboardGallery />
        </div>
      </section>

      <section id="web-apps" className={styles.chapter} aria-labelledby="web-apps-title">
        <div className={styles.wrap}>
          <div className={styles.split}>
            <div className={styles.splitIntro}>
              <p className={styles.kicker}>Custom web apps &amp; automation</p>
              <h2 id="web-apps-title">Connect the workflow.</h2>
              <p>We build the software behind the screen, from booking and intake to user accounts, databases, and automated follow-ups.</p>
              <Link href="/services/full-stack-apps" className={styles.textLink}>Explore custom web development <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
            <HomeBookingDemo />
          </div>
        </div>
      </section>

      <section id="start" className={styles.chapter} aria-labelledby="start-title">
        <div className={styles.wrap}>
          <div className={styles.split}>
            <div className={styles.splitIntro}>
              <p className={styles.kicker}>Working with GridSpell</p>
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

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Building2,
  Dumbbell,
  Flower2,
  Gem,
  HardHat,
  HeartPulse,
  Landmark,
  PanelsTopLeft,
  PenTool,
  Utensils,
  Zap,
  type LucideIcon
} from "lucide-react";
import { ActionLink } from "@/components/ui/ActionControl";
import { PreviewControls } from "@/components/gallery/PreviewControls";
import { landingPageConcepts, type LandingPageConcept } from "@/config/landing-pages";
import { LandingArt } from "./LandingArt";
import styles from "@/components/gallery/Gallery.module.css";
import local from "./LandingGallery.module.css";

function theme(
  name: string,
  icon: LucideIcon,
  bloom: string,
  accent: string,
  highlight: string,
  caption: string
) {
  return {
    name,
    icon,
    colors: { "--bloom": bloom, "--accent": accent, "--highlight": highlight } as CSSProperties,
    caption
  };
}

const themes: Record<string, ReturnType<typeof theme>> = {
  "event-launch": theme(
    "Signal Live",
    AudioLines,
    "#8d46ff",
    "#fa91a5",
    "#e0ff44",
    "A concert-sized opening leads into the speaker lineup, schedule and ticket options."
  ),
  "beauty-booking": theme(
    "Sora",
    Flower2,
    "#dc6f63",
    "#ffc3ae",
    "#f8a5cc",
    "Browse treatments and prices, meet the artists and book a visit."
  ),
  "ecommerce-drop": theme(
    "Pulse Drip",
    Zap,
    "#a5df09",
    "#d8ff50",
    "#b595ff",
    "Pick a flavour to see the can change, then build a custom pack."
  ),
  "contractor-pro": theme(
    "TrueNorth",
    HardHat,
    "#fe5f22",
    "#ff9557",
    "#92c9ff",
    "Homeowners can check past projects, confirm service areas and request an estimate."
  ),
  "saas-modern": theme(
    "FlowPilot AI",
    PanelsTopLeft,
    "#006da8",
    "#6fe8f2",
    "#c3a4ff",
    "Show the software in action before visitors compare plans and sign up."
  ),
  "restaurant-local": theme(
    "Casa Ember",
    Utensils,
    "#d44417",
    "#ff965e",
    "#ffe2a2",
    "A menu you can flip through, with hours, directions and reservations close at hand."
  ),
  "product-3d-launch": theme(
    "Dota 2",
    Gem,
    "#b43316",
    "#ff855f",
    "#ead7ae",
    "Scroll through a cinematic title reveal and explore an interactive character collection."
  ),
  "luxury-real-estate": theme(
    "Morrow",
    Building2,
    "#48749b",
    "#a3d8fc",
    "#efd19d",
    "Tour featured homes and neighbourhoods, then request a private showing."
  ),
  "dental-trust": theme(
    "Luma",
    HeartPulse,
    "#12947a",
    "#91f1d3",
    "#c8eddc",
    "Help new patients explore the clinic, read reviews and book their first visit."
  ),
  "fitness-coach": theme(
    "Volt",
    Dumbbell,
    "#304fef",
    "#cfff36",
    "#80baff",
    "Show potential clients how training works and invite them to apply for coaching."
  ),
  "law-firm-classic": theme(
    "Alder & Finch",
    Landmark,
    "#ac2e40",
    "#ffad98",
    "#e9ca90",
    "Guide prospective clients from a legal question to the right practice area and a consultation."
  ),
  "creator-brand": theme(
    "Nora Vale",
    PenTool,
    "#ce8207",
    "#ffcd65",
    "#ef996d",
    "Bring selected work, creative services and a newsletter together under one name."
  )
};

const categoryOptions = [
  "All",
  ...Array.from(new Set(landingPageConcepts.map((concept) => concept.category)))
];

const styleOptions = ["All", "Classic", "Modern", "3D", "Luxury", "Bold"];

const quizBusinessOptions = [
  {
    label: "Local service",
    tokens: ["home", "contractor", "dental", "restaurant", "beauty", "professional"]
  },
  { label: "Software / app", tokens: ["saas", "software", "ai", "dashboard", "startup"] },
  { label: "Product / ecommerce", tokens: ["product", "ecommerce", "commerce", "launch"] },
  { label: "Personal brand", tokens: ["creator", "personal", "consultant", "coach"] },
  { label: "Event / campaign", tokens: ["event", "workshop", "conference", "registration"] }
] as const;

const quizGoalOptions = [
  { label: "Get leads", tokens: ["estimate", "consultation", "inquiry", "lead"] },
  { label: "Book appointments", tokens: ["booking", "reservations", "appointment", "calls"] },
  { label: "Sell or preorder", tokens: ["sales", "preorders", "waitlist", "product"] },
  { label: "Grow audience", tokens: ["email", "newsletter", "creator"] },
  { label: "Register people", tokens: ["registration", "tickets", "events"] }
] as const;

const quizStyleOptions = [
  { label: "Classic", tokens: ["classic", "trust", "professional"] },
  { label: "Modern", tokens: ["modern", "tech", "editorial"] },
  { label: "Premium", tokens: ["luxury", "premium", "soft"] },
  { label: "Bold", tokens: ["bold", "campaign", "energetic"] },
  { label: "3D / wow", tokens: ["3d", "product", "launch"] }
] as const;

function startDesignHref(concept: LandingPageConcept) {
  const params = new URLSearchParams({
    package: "landing-page",
    projectType: "Landing page",
    source: concept.slug,
    design: concept.title
  });
  return `/start-project?${params.toString()}`;
}

function screenshotPath(concept: LandingPageConcept) {
  return `/landing-page-screenshots/${concept.slug}.jpg`;
}

function getRecommendation(business: string, goal: string, style: string) {
  const options = [...quizBusinessOptions, ...quizGoalOptions, ...quizStyleOptions];
  const labels = [business, goal, style];
  const tokens = labels.flatMap((label) => options.find((option) => option.label === label)?.tokens ?? []);

  return (
    entries
      .map((concept) => {
        const searchable = [
          concept.slug,
          concept.title,
          concept.category,
          concept.businessType,
          concept.style,
          concept.styleFamily,
          concept.goal,
          concept.tags.join(" "),
          concept.recommendedFor.join(" ")
        ]
          .join(" ")
          .toLowerCase();

        return {
          concept,
          score: tokens.reduce(
            (score, token) => score + (searchable.includes(token.toLowerCase()) ? 1 : 0),
            0
          )
        };
      })
      .sort((a, b) => b.score - a.score)[0]?.concept ?? entries[0]
  );
}

const entries = landingPageConcepts.map((concept) => ({ ...concept, ...themes[concept.slug] }));
type Entry = (typeof entries)[number];

function Preview({ entry, featured = false }: { entry: Entry; featured?: boolean }) {
  return (
    <div className={styles.glow}>
      <LandingArt slug={entry.slug} />
      <Link
        href={entry.demoHref ?? startDesignHref(entry)}
        prefetch={false}
        aria-label={`Open ${entry.name} demo`}
        className={`${featured ? styles.feature : styles.preview} ${local.frame}`}
      >
        <div key={entry.slug}>
          <Image
            src={screenshotPath(entry)}
            alt={`${entry.name} — ${entry.title}`}
            fill
            sizes="(max-width: 800px) 92vw, (max-width: 1560px) 48vw, 750px"
            unoptimized
            loading={featured ? "eager" : "lazy"}
          />
        </div>
      </Link>
    </div>
  );
}

function Hero() {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      entries.findIndex((entry) => entry.slug === "event-launch")
    )
  );
  const entry = entries[index];
  const href = entry.demoHref ?? startDesignHref(entry);
  const Icon = entry.icon;
  return (
    <section className={`${styles.hero} ${local.hero}`} data-palette={entry.slug} style={entry.colors}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>
          <Icon size={19} aria-hidden="true" />
          {entry.title}
        </p>
        <h1>
          Landing page
          <br />
          <span>gallery.</span>
        </h1>
        <p className={styles.copy}>
          Explore {entries.length} interactive designs for bookings, product launches, events and more. Pick
          a starting point and we’ll tailor it to your brand.
        </p>
        <div className={styles.actions}>
          <ActionLink href={href} prefetch={false} className={styles.try}>
            View demo <ArrowUpRight size={16} />
          </ActionLink>
          <Link href="#gallery">
            Browse all {entries.length} <ArrowDown size={16} />
          </Link>
        </div>
      </div>
      <div className={styles.showcase} role="group" aria-label="Featured landing pages">
        <Preview entry={entry} featured />
        <PreviewControls
          items={entries}
          index={index}
          onChange={setIndex}
          href={href}
          caption={entry.name}
        />
      </div>
    </section>
  );
}

function Design({ entry }: { entry: Entry }) {
  return (
    <article data-palette={entry.slug} style={entry.colors}>
      <Preview entry={entry} />
      <p className={styles.meta}>
        {entry.name}
        <span>/</span>
        {entry.styleFamily}
      </p>
      <h2>{entry.title}</h2>
      <p className={styles.copy}>{entry.caption}</p>
      <div className={styles.links}>
        <Link href={entry.demoHref ?? startDesignHref(entry)} prefetch={false}>
          Open demo <ArrowUpRight size={17} />
        </Link>
        <Link href={startDesignHref(entry)}>
          Use this design <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}

function Finder() {
  const [business, setBusiness] = useState("Local service");
  const [goal, setGoal] = useState("Get leads");
  const [style, setStyle] = useState("Modern");
  const recommendation = getRecommendation(business, goal, style);
  return (
    <section id="finder" aria-label="Design finder" className={`${styles.grid} ${local.finder}`}>
      <div>
        <p className={styles.eyebrow}>Design finder</p>
        <h2>Which page fits?</h2>
        <p className={styles.copy}>
          Tell us what you do and what you want visitors to do next. Your match updates as you choose.
        </p>
        {[
          { label: "Business", value: business, set: setBusiness, options: quizBusinessOptions },
          { label: "Goal", value: goal, set: setGoal, options: quizGoalOptions },
          { label: "Style", value: style, set: setStyle, options: quizStyleOptions }
        ].map(({ label, value, set, options }) => (
          <label key={label}>
            {label}
            <select value={value} onChange={(e) => set(e.target.value)}>
              {options.map((option) => (
                <option key={option.label}>{option.label}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        <Design entry={recommendation} />
      </div>
    </section>
  );
}

export function LandingPageGalleryExperience() {
  const [category, setCategory] = useState("All");
  const [style, setStyle] = useState("All");
  const filtered = entries.filter(
    (entry) =>
      (category === "All" || category === entry.category) &&
      (style === "All" || style === entry.styleFamily)
  );
  return (
    <main className={`${styles.page} ${local.page}`}>
      <Hero />
      <section id="gallery" className={styles.gallery} aria-label="Landing page demos">
        <div className={`${styles.filters} ${local.filters}`}>
          <div role="group" aria-label="Filter by style">
            {styleOptions.map((option) => (
              <button key={option} aria-pressed={option === style} onClick={() => setStyle(option)}>
                {option}
              </button>
            ))}
          </div>
          <select
            aria-label="Filter by industry"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categoryOptions.map((option) => (
              <option key={option} value={option}>
                {option === "All" ? "All industries" : option}
              </option>
            ))}
          </select>
          <span role="status">
            {filtered.length} {filtered.length === 1 ? "demo" : "demos"}
          </span>
          <Link href="#finder">
            Find my design <ArrowDown size={15} />
          </Link>
        </div>
        {filtered.length ? (
          <div className={styles.grid}>
            {filtered.map((entry) => (
              <Design key={entry.slug} entry={entry} />
            ))}
          </div>
        ) : (
          <div className={local.empty}>
            No designs match both filters.{" "}
            <button
              onClick={() => {
                setStyle("All");
                setCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <Finder />
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ClipboardCheck,
  Clock3,
  FolderKanban,
  Layers3,
  LayoutDashboard,
  PanelTop,
  Send
} from "lucide-react";

import { HomeServiceShowcase } from "@/components/home/HomeServiceShowcase";
import { HomePortalTour } from "@/components/home/HomePortalTour";
import styles from "@/components/home/HomeShowcase.module.css";
import { StaticWorkGallery, WorkCarouselScene } from "@/components/home/WorkCarouselScene";
import { ActionLink } from "@/components/ui/ActionControl";
import { Container } from "@/components/ui/Container";
import { packages, type PricingPackageId } from "@/config/packages";
import { useHydrated, useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

const SCENE_LABELS = [
  "Introduction",
  "What we build",
  "Selected work",
  "Process",
  "Client experience",
  "Investment",
  "Start a project"
] as const;

const SCENE_COUNT = SCENE_LABELS.length;
const TOTAL_SCROLL_UNITS = 10;
const SERVICES_SCENE = 1;
const PORTAL_SCENE = 4;

type SceneVariant =
  | "hero"
  | "rise"
  | "slide-left"
  | "slide-right"
  | "perspective"
  | "fan"
  | "zoom";

type TransformState = {
  x: number;
  y: number;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  blur: number;
};

type ScenePosition = "enter" | "active" | "exit";

type SceneDefinition = {
  label: (typeof SCENE_LABELS)[number];
  anchor: number;
  activeUntil: number;
  input: number[];
  opacity: number[];
  positions: ScenePosition[];
};

type PageScope = "1-5" | "6-10" | "10+";
type ProductType = "website" | "cms" | "portal";

const SCENE_DEFINITIONS: SceneDefinition[] = [
  {
    label: "Introduction",
    anchor: 0,
    activeUntil: 0.075,
    input: [0, 0.03, 0.095],
    opacity: [1, 1, 0],
    positions: ["active", "active", "exit"]
  },
  {
    label: "What we build",
    anchor: 0.105,
    activeUntil: 0.225,
    input: [0.065, 0.105, 0.205, 0.245],
    opacity: [0, 1, 1, 0],
    positions: ["enter", "active", "active", "exit"]
  },
  {
    label: "Selected work",
    anchor: 0.265,
    activeUntil: 0.575,
    input: [0.225, 0.265, 0.555, 0.605],
    opacity: [0, 1, 1, 0],
    positions: ["enter", "active", "active", "exit"]
  },
  {
    label: "Process",
    anchor: 0.625,
    activeUntil: 0.695,
    input: [0.585, 0.625, 0.675, 0.725],
    opacity: [0, 1, 1, 0],
    positions: ["enter", "active", "active", "exit"]
  },
  {
    label: "Client experience",
    anchor: 0.745,
    activeUntil: 0.81,
    input: [0.705, 0.745, 0.79, 0.83],
    opacity: [0, 1, 1, 0],
    positions: ["enter", "active", "active", "exit"]
  },
  {
    label: "Investment",
    anchor: 0.85,
    activeUntil: 0.94,
    input: [0.81, 0.85, 0.918, 0.96],
    opacity: [0, 1, 1, 0],
    positions: ["enter", "active", "active", "exit"]
  },
  {
    label: "Start a project",
    anchor: 0.975,
    activeUntil: 1,
    input: [0.945, 0.975, 1],
    opacity: [0, 1, 1],
    positions: ["enter", "active", "active"]
  }
];

const SCENE_VARIANTS: Record<
  SceneVariant,
  { enter: TransformState; active: TransformState; exit: TransformState }
> = {
  hero: {
    enter: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 0, y: -84, scale: 0.94, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 12 }
  },
  rise: {
    enter: { x: 0, y: 90, scale: 0.965, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 8 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 0, y: -64, scale: 0.975, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 8 }
  },
  "slide-left": {
    enter: { x: 150, y: 20, scale: 0.97, rotateX: 0, rotateY: -4, rotateZ: 0, blur: 9 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: -120, y: -16, scale: 0.97, rotateX: 0, rotateY: 4, rotateZ: 0, blur: 9 }
  },
  "slide-right": {
    enter: { x: -150, y: 20, scale: 0.97, rotateX: 0, rotateY: 4, rotateZ: 0, blur: 9 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 120, y: -16, scale: 0.97, rotateX: 0, rotateY: -4, rotateZ: 0, blur: 9 }
  },
  perspective: {
    enter: { x: 0, y: 120, scale: 0.88, rotateX: 13, rotateY: 0, rotateZ: 0, blur: 10 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 0, y: -90, scale: 0.94, rotateX: -8, rotateY: 0, rotateZ: 0, blur: 10 }
  },
  fan: {
    enter: { x: 0, y: 95, scale: 0.9, rotateX: 0, rotateY: 0, rotateZ: -2.5, blur: 8 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 0, y: -72, scale: 0.95, rotateX: 0, rotateY: 0, rotateZ: 2.5, blur: 9 }
  },
  zoom: {
    enter: { x: 0, y: 42, scale: 0.74, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 14 },
    active: { x: 0, y: 0, scale: 1, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 0 },
    exit: { x: 0, y: -18, scale: 1.04, rotateX: 0, rotateY: 0, rotateZ: 0, blur: 4 }
  }
};

const kickoff = [
  {
    icon: Send,
    title: "Send a project request",
    detail: "Tell us what you want to build, your goals, and when you’d like to launch."
  },
  {
    icon: ClipboardCheck,
    title: "Review the proposal",
    detail: "Discuss your brief with us and review the proposed scope and pricing in your workspace."
  },
  {
    icon: FolderKanban,
    title: "Follow the work",
    detail: "Once the project starts, check progress, share files, and review work from your dashboard."
  }
] as const;

function sceneTimeline(index: number) {
  return SCENE_DEFINITIONS[index];
}

function getActiveScene(progress: number) {
  const index = SCENE_DEFINITIONS.findIndex((scene) => progress <= scene.activeUntil);
  return index === -1 ? SCENE_COUNT - 1 : index;
}

function SceneFrame({
  index,
  active,
  progress,
  variant,
  children,
  className
}: {
  index: number;
  active: boolean;
  progress: MotionValue<number>;
  variant: SceneVariant;
  children: React.ReactNode;
  className?: string;
}) {
  const timeline = sceneTimeline(index);
  const states = SCENE_VARIANTS[variant];
  const values = timeline.positions.map((position) => states[position]);

  const opacity = useTransform(progress, timeline.input, timeline.opacity);
  const x = useTransform(progress, timeline.input, values.map((value) => value.x));
  const y = useTransform(progress, timeline.input, values.map((value) => value.y));
  const scale = useTransform(progress, timeline.input, values.map((value) => value.scale));
  const rotateX = useTransform(progress, timeline.input, values.map((value) => value.rotateX));
  const rotateY = useTransform(progress, timeline.input, values.map((value) => value.rotateY));
  const rotateZ = useTransform(progress, timeline.input, values.map((value) => value.rotateZ));
  const filter = useTransform(progress, timeline.input, values.map((value) => `blur(${value.blur}px)`));

  return (
    <motion.section
      className={cn(
        "absolute inset-0 flex items-center overflow-clip pt-24",
        active ? "pointer-events-auto" : "pointer-events-none",
        className
      )}
      style={{
        opacity,
        x,
        y,
        scale,
        rotateX,
        rotateY,
        rotateZ,
        filter,
        transformPerspective: 1600,
        transformOrigin: "50% 50%",
        willChange: "opacity, transform, filter"
      }}
      aria-hidden={!active}
      inert={!active}
    >
      {children}
    </motion.section>
  );
}

function GridSpellG({ outline = false, className }: { outline?: boolean; className?: string }) {
  const id = useId();
  const gradientId = `${id}-gradient`;
  const glowId = `${id}-glow`;
  const strokeWidth = outline ? 56 : 150;

  return (
    <svg viewBox="0 0 1000 1000" className={cn("h-full w-full", className)} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={gradientId} x1="180" y1="170" x2="835" y2="810" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9D87FF" />
          <stop offset="38%" stopColor="#7C5CFF" />
          <stop offset="72%" stopColor="#67AEFF" />
          <stop offset="100%" stopColor="#29D6FF" />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={outline ? 4 : 10} result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.9 0" result="softGlow" />
          <feMerge>
            <feMergeNode in="softGlow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g opacity={outline ? 0.72 : 1} filter={`url(#${glowId})`}>
        <path d="M770 308 C704 243 613 208 500 208 C337 208 208 337 208 500 C208 663 337 792 500 792 C634 792 748 705 786 584" stroke={`url(#${gradientId})`} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M580 560 H792" stroke={`url(#${gradientId})`} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function SharedBackground({ progress }: { progress: MotionValue<number> }) {
  const mainOpacity = useTransform(progress, [0, 0.04, 0.14, 1], [0.96, 0.96, 0.3, 0.3]);
  const mainRotate = useTransform(progress, [0, 0.45, 1], [-9, 4, 12]);
  const mainScale = useTransform(progress, [0, 0.35, 0.7, 1], [1, 1.06, 0.96, 1.11]);
  const mainX = useTransform(progress, [0, 0.45, 1], ["0%", "-4%", "4%"]);
  const mainY = useTransform(progress, [0, 0.5, 1], ["0%", "5%", "-2%"]);
  const outlineRotate = useTransform(progress, [0, 0.5, 1], [8, -4, -12]);
  const outlineScale = useTransform(progress, [0, 0.4, 1], [1.03, 1.08, 1.01]);
  const outlineX = useTransform(progress, [0, 0.5, 1], ["6%", "-2%", "-8%"]);
  const outlineY = useTransform(progress, [0, 0.5, 1], ["-2%", "2%", "-5%"]);
  const secondaryX = useTransform(progress, [0, 1], ["18%", "-16%"]);
  const secondaryOpacity = useTransform(progress, [0, 0.45, 1], [0.25, 0.55, 0.3]);
  const outlineOpacity = useTransform(progress, [0, 0.06, 0.14, 1], [0.26, 0.26, 0.1, 0.1]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className={styles.heroDots} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_18%,rgba(124,92,255,0.17),transparent_35rem),radial-gradient(circle_at_84%_78%,rgba(41,214,255,0.07),transparent_30rem)]" />
      <motion.div className="home-shared-g-outline absolute right-[-2vw] top-[-9vh] h-[min(82vw,980px)] w-[min(82vw,980px)]" style={{ rotate: outlineRotate, scale: outlineScale, x: outlineX, y: outlineY, opacity: outlineOpacity }}>
        <GridSpellG outline />
      </motion.div>
      <motion.div className="home-shared-g absolute right-[-7vw] top-[-11vh] h-[min(84vw,1020px)] w-[min(84vw,1020px)]" style={{ rotate: mainRotate, scale: mainScale, x: mainX, y: mainY, opacity: mainOpacity }}>
        <GridSpellG />
      </motion.div>
      <motion.div className="absolute right-[9%] top-[19%] h-[34rem] w-[34rem] rounded-full bg-[#7c5cff]/10 blur-[160px]" style={{ x: secondaryX, opacity: secondaryOpacity }} />
      <motion.div className="absolute bottom-[8%] right-[4%] h-[20rem] w-[20rem] rounded-full bg-[#29d6ff]/8 blur-[130px]" style={{ x: outlineX, opacity: secondaryOpacity }} />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07080c]/70 to-transparent" />
    </div>
  );
}

function SceneHeading({ eyebrow, title, text, align = "left" }: { eyebrow: string; title: string; text: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-4xl", align === "center" && "mx-auto text-center")}>
      <p className="text-[0.66rem] font-semibold uppercase tracking-[0.42em] text-[#8be9ff]">{eyebrow}</p>
      <h2 className="mt-5 text-balance font-display text-[clamp(3.1rem,5.4vw,6.8rem)] font-semibold leading-[0.88] tracking-[-0.066em] text-white">{title}</h2>
      <p className={cn("mt-6 max-w-3xl text-base leading-8 text-white/46 sm:text-lg", align === "center" && "mx-auto")}>{text}</p>
    </div>
  );
}

function HeroProjectLink() {
  const magnetic = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const x = useSpring(offsetX, { stiffness: 330, damping: 24 });
  const y = useSpring(offsetY, { stiffness: 330, damping: 24 });

  function followPointer(event: PointerEvent<HTMLAnchorElement>) {
    if (!magnetic || event.pointerType !== "mouse") return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    offsetX.set(12 * ((event.clientX - left) / width - 0.5));
    offsetY.set(8 * ((event.clientY - top) / height - 0.5));
  }

  function resetPointer() {
    offsetX.set(0);
    offsetY.set(0);
  }

  return (
    <ActionLink
      href="/start-project"
      className="min-h-14 motion-reduce:hover:translate-y-0"
      onPointerMove={followPointer}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      <motion.span className="inline-flex items-center gap-2" style={{ x: magnetic ? x : 0, y: magnetic ? y : 0 }}>
        Start a project <ArrowUpRight className="size-4" aria-hidden="true" />
      </motion.span>
    </ActionLink>
  );
}

function HeroScene({
  headingAs = "h1",
  onExploreServices
}: {
  headingAs?: "h1" | "div";
  onExploreServices?: () => void;
}) {
  const Heading = headingAs;

  return (
    <Container className={styles.hero}>
      {headingAs === "h1" ? (
        <div className={styles.staticHeroArt} aria-hidden="true">
          <div className={styles.heroDots} />
          <div className={styles.staticHeroMark}><GridSpellG /></div>
        </div>
      ) : null}
      <div className={styles.heroCopy}>
        <Heading
          role={headingAs === "div" ? "heading" : undefined}
          aria-level={headingAs === "div" ? 1 : undefined}
          className="font-display font-semibold text-white"
        >
          Built to <span className="block bg-linear-to-r from-[#a99aff] via-[#7eb3ff] to-[#8be9ff] bg-clip-text text-transparent">stand out.</span>
        </Heading>
        <p>Custom websites, client portals, automation, and web apps.</p>
        <div className={styles.heroActions}>
          <HeroProjectLink />
          {onExploreServices ? (
            <button type="button" onClick={onExploreServices} className={styles.textLink}>
              Explore services <ArrowDown size={15} aria-hidden="true" />
            </button>
          ) : (
            <Link href="#what-we-build" className={styles.textLink}>
              Explore services <ArrowDown size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </Container>
  );
}

function ProcessScene() {
  return (
    <Container className="grid max-w-[1640px] items-center gap-7 py-6 xl:grid-cols-[0.77fr_1.23fr] xl:gap-10">
      <div>
        <SceneHeading
          eyebrow="Working with GridSpell"
          title="From brief to launch."
          text="You’ll know what we’re working on and what we need from you along the way."
        />
        <Link href="/process" className={`mt-4 ${styles.textLink}`}>
          See the full process <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ol className="min-w-0 border-t border-dotted border-white/30">
        {kickoff.map(({ icon: Icon, title, detail }) => (
          <li key={title} className="flex items-start gap-4 border-b border-dotted border-white/30 py-4 sm:py-5">
            <span className="grid size-9 shrink-0 place-items-center text-[#8be9ff]">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-white/70">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Container>
  );
}

function recommendation(pages: PageScope, type: ProductType): PricingPackageId {
  if (pages === "10+" || type === "portal") return "custom";
  if (pages === "6-10" || type === "cms") return "growth";
  return "launch";
}

function PricingScene() {
  const [pages, setPages] = useState<PageScope>("1-5");
  const [type, setType] = useState<ProductType>("website");
  const packageId = recommendation(pages, type);
  const selectedPackage = packages.find((item) => item.id === packageId) ?? packages[0];
  const high =
    selectedPackage.startingPrice +
    Math.max(
      700,
      Math.round((selectedPackage.startingPrice * 0.15) / 50) * 50
    );
  const money = (value: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(value);

  return (
    <Container className="grid h-full items-center gap-10 py-7 xl:grid-cols-[0.68fr_1.32fr]">
      <div>
        <SceneHeading eyebrow="Investment" title="Get a useful starting range." text="Answer two quick questions for a recommended starting package, then continue to the complete estimator." />
        <Link href={`/pricing?pages=${encodeURIComponent(pages)}&type=${type}&package=${packageId}#estimate-builder`} className="mt-8 inline-flex items-center gap-3 border-b border-[#8be9ff]/40 pb-2 text-xs font-semibold uppercase tracking-[0.17em] text-[#8be9ff]">Build a complete estimate <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <div className="grid gap-6 border-y border-dotted border-white/30 py-5 lg:grid-cols-[1.03fr_.97fr]">
        <div className="min-w-0">
          <p className="text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-[#8be9ff]">Page count</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(["1-5", "6-10", "10+"] as const).map((option) => (
              <button key={option} type="button" onClick={() => setPages(option)} aria-pressed={pages === option} className={styles.priceChoice}>{option === "1-5" ? "1–5" : option === "6-10" ? "6–10" : "10+"}</button>
            ))}
          </div>
          <p className="mt-7 text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-[#8be9ff]">Project type</p>
          <div className="mt-4 grid gap-2">
            {([["website", "Website", PanelTop], ["cms", "Website + CMS", Layers3], ["portal", "Portal / system", LayoutDashboard]] as const).map(([value, label, Icon]) => (
              <button key={value} type="button" onClick={() => setType(value)} aria-pressed={type === value} className={`${styles.priceChoice} flex items-center gap-3 text-left`}><Icon className="h-4 w-4 text-[#8be9ff]" />{label}</button>
            ))}
          </div>
        </div>
        <div className="min-w-0 border-t border-dotted border-white/30 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <p className="text-[0.56rem] font-semibold uppercase tracking-[0.24em] text-[#8be9ff]">Recommended starting point</p>
          <h3 className="mt-5 font-display text-5xl font-semibold tracking-[-0.07em] text-white">{selectedPackage.name}</h3>
          <p className="mt-4 text-sm leading-7 text-white/40">{selectedPackage.summary}</p>
          <div className="mt-6 border-t border-white/[0.08] pt-6"><p className="text-[0.5rem] uppercase tracking-[0.18em] text-white/24">Estimated investment</p><p className="mt-3 font-display text-3xl font-semibold tracking-[-0.06em] text-white 2xl:text-4xl">{money(selectedPackage.startingPrice)}–{money(high)}</p><p className="mt-4 flex items-center gap-2 text-sm text-white/40"><Clock3 className="h-4 w-4 text-[#8be9ff]" />{selectedPackage.timeline}</p></div>
          <ul className="mt-6 grid gap-2">{selectedPackage.features.slice(0, 3).map((feature) => <li key={feature} className="flex gap-2.5 text-xs leading-5 text-white/48"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8be9ff]" />{feature}</li>)}</ul>
        </div>
      </div>
    </Container>
  );
}

function FinalScene() {
  return (
    <Container className="relative flex h-full flex-col items-center justify-center py-8 text-center">
      <div className="absolute left-1/2 top-1/2 -z-10 h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c5cff]/16 blur-[150px]" />
      <h2 className="mt-6 max-w-[13ch] text-balance font-display text-[clamp(3.8rem,7.4vw,8.8rem)] font-semibold leading-[0.84] tracking-[-0.072em] text-white">Ready to build something worth remembering?</h2>
      <p className="mt-7 max-w-2xl text-lg leading-8 text-white/44">Share what you want to build. We’ll talk through the scope, timeline, and next step with you.</p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row"><ActionLink href="/start-project" className="min-h-14 px-8">Start your project <ArrowUpRight className="h-4 w-4" /></ActionLink><Link href="/pricing" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.035] px-7 text-sm font-semibold text-white/58 transition hover:text-white">Explore pricing <ArrowRight className="h-4 w-4" /></Link></div>
    </Container>
  );
}

function SceneRail({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return (
    <nav className="absolute right-5 top-1/2 z-40 hidden -translate-y-1/2 2xl:block" aria-label="Homepage scenes">
      <div className="grid gap-3">
        {SCENE_LABELS.map((label, index) => (
          <button key={label} type="button" onClick={() => onSelect(index)} className="group flex items-center justify-end gap-3" aria-label={`Go to ${label}`} aria-current={active === index ? "step" : undefined}>
            <span className={cn("text-[0.56rem] uppercase tracking-[0.24em] transition duration-300", active === index ? "text-white/62" : "text-white/0 group-hover:text-white/30")}>{label}</span>
            <span className={cn("h-px transition-all duration-300", active === index ? "w-9 bg-[#8be9ff]" : "w-3 bg-white/18 group-hover:w-5")} />
          </button>
        ))}
      </div>
    </nav>
  );
}

function DesktopPresentation() {
  const trackRef = useRef<HTMLElement>(null);
  const servicesHeading = useRef<HTMLHeadingElement>(null);
  const portalHeading = useRef<HTMLHeadingElement>(null);
  const jumpTarget = useRef<number | null>(null);
  const { scrollYProgress: rawProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(rawProgress, { stiffness: 125, damping: 32, mass: 0.28, restDelta: 0.0005 });
  const workRawProgress = useTransform(rawProgress, [0.265, 0.555], [0, 1], { clamp: true });
  const workProgress = useSpring(workRawProgress, { stiffness: 150, damping: 34, mass: 0.24, restDelta: 0.0005 });
  const [activeScene, setActiveScene] = useState(0);

  useMotionValueEvent(rawProgress, "change", (value) => {
    const next = getActiveScene(value);
    setActiveScene((current) => (current === next ? current : next));
  });

  useEffect(() => {
    if (activeScene !== jumpTarget.current) return;
    jumpTarget.current = null;
    const heading = activeScene === SERVICES_SCENE ? servicesHeading : portalHeading;
    heading.current?.focus({ preventScroll: true });
  }, [activeScene]);

  function jumpTo(index: number) {
    jumpTarget.current = index;
    scrollToScene(index);
  }

  function scrollToScene(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = window.scrollY + rect.top;
    const scrollableDistance = Math.max(0, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: trackTop + scrollableDistance * SCENE_DEFINITIONS[index].anchor, behavior: "smooth" });
  }

  return (
    <section ref={trackRef} className="home-presentation-track relative" style={{ height: `${TOTAL_SCROLL_UNITS * 100}dvh` }}>
      <div className="sticky top-0 h-dvh overflow-clip bg-[#07080c]">
        <SharedBackground progress={progress} />
        <SceneRail active={activeScene} onSelect={scrollToScene} />
        <SceneFrame index={0} active={activeScene === 0} progress={progress} variant="hero"><HeroScene headingAs="div" onExploreServices={() => jumpTo(SERVICES_SCENE)} /></SceneFrame>
        <SceneFrame index={1} active={activeScene === 1} progress={progress} variant="slide-left"><HomeServiceShowcase headingRef={servicesHeading} onExplorePortal={() => jumpTo(PORTAL_SCENE)} /></SceneFrame>
        <SceneFrame index={2} active={activeScene === 2} progress={progress} variant="rise"><WorkCarouselScene progress={workProgress} /></SceneFrame>
        <SceneFrame index={3} active={activeScene === 3} progress={progress} variant="slide-right"><ProcessScene /></SceneFrame>
        <SceneFrame index={4} active={activeScene === 4} progress={progress} variant="perspective"><HomePortalTour headingRef={portalHeading} /></SceneFrame>
        <SceneFrame index={5} active={activeScene === 5} progress={progress} variant="fan"><PricingScene /></SceneFrame>
        <SceneFrame index={6} active={activeScene === 6} progress={progress} variant="zoom"><FinalScene /></SceneFrame>
      </div>
    </section>
  );
}

function StaticHomepage() {
  return (
    <div className="home-static-layout relative overflow-hidden">
      <div className="page-grid pointer-events-none absolute inset-0 opacity-40" />
      <section className="relative"><HeroScene /></section>
      <section className="home-static-scene"><HomeServiceShowcase anchor="what-we-build" /></section>
      <section className="home-static-scene"><StaticWorkGallery /></section>
      <section className="home-static-scene"><ProcessScene /></section>
      <section className="home-static-scene"><HomePortalTour anchor="client-portal-demo" /></section>
      <section className="home-static-scene"><PricingScene /></section>
      <section className="home-static-scene min-h-[80svh]"><FinalScene /></section>
    </div>
  );
}

export function HomeExperience() {
  const hydrated = useHydrated();
  const presentation = useMediaQuery("(min-width: 1280px) and (prefers-reduced-motion: no-preference)");

  return (
    <div className="home-experience">
      <div className="home-presentation-only" inert={hydrated && !presentation}>
        <DesktopPresentation />
      </div>

      <div className="home-static-only" inert={hydrated && presentation}>
        <StaticHomepage />
      </div>
    </div>
  );
}

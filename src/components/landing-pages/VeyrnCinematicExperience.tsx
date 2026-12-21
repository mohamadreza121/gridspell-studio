"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronUp, Crosshair } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { DemoLogo } from "./DemoLogo";
import styles from "./VeyrnCinematicExperience.module.css";

const heroes = [
  {
    letter: "V",
    name: "Oren",
    title: "Last pilot out of the lowlands.",
    attribute: "Wind",
    role: "Captain · Helmsman",
    image: "oren",
    color: "#cf5539",
    shade: "#281513",
    glow: "#743523",
    letterArt: { x: -49, y: 10, size: 320 },
    quote: "The clouds remember a way through."
  },
  {
    letter: "E",
    name: "Sela",
    title: "She charts the stars that fell.",
    attribute: "Starlight",
    role: "Navigator · Cartographer",
    image: "sela",
    color: "#82b8c6",
    shade: "#101d30",
    glow: "#355c81",
    letterArt: { x: -65, y: 16, size: 320 },
    quote: "I draw the islands where they’ll be tomorrow."
  },
  {
    letter: "Y",
    name: "Vesper",
    title: "First to cross the thunder line.",
    attribute: "Echo",
    role: "Scout · Storm listener",
    image: "vesper",
    color: "#70b7a7",
    shade: "#0d2429",
    glow: "#24676b",
    letterArt: { x: -10, y: 12, size: 320 },
    quote: "Hear that? The sky is about to split."
  },
  {
    letter: "R",
    name: "Pella",
    title: "She keeps the city aloft.",
    attribute: "Ember",
    role: "Engineer · Furnace keeper",
    image: "pella",
    color: "#dca97b",
    shade: "#302016",
    glow: "#91603a",
    letterArt: { x: -77, y: 9, size: 320 },
    quote: "Give me a spark and one more minute."
  },
  {
    letter: "N",
    name: "Orineth",
    title: "Keeper of the drowned bell.",
    attribute: "Veil",
    role: "Oracle · Keeper of names",
    image: "orineth",
    color: "#b79cfa",
    shade: "#201440",
    glow: "#7553a8",
    letterArt: { x: -10, y: 12, size: 320 },
    quote: "I know the names of every island we lost."
  },
] as const;

// Each letter uses the same 300 x 340 drawing space for the face and its extrusion.
const letterPaths = [
  "M2 20H130L108 47L158 216L207 47L187 20H298L277 47L165 327H135L23 47Z",
  "M20 20H275V103L234 71H118V140H204L229 122V212L204 192H118V269H236L279 230V320H20L45 292V48Z",
  "M0 20H129L110 46L156 142L205 46L186 20H299L271 48L186 196V290L215 320H86L114 290V196L28 48Z",
  "M12 20H166Q274 20 274 112Q274 175 213 198L271 291L300 320H199L139 211H110V292L135 320H12L38 292V48ZM110 71V160H147Q200 160 200 115Q200 71 147 71Z",
  "M4 20H99L213 205V47L189 20H297L276 47V320H212L87 124V293L111 320H4L25 293V47Z"
];

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};

function HeroLetter({ index }: { index: number }) {
  const hero = heroes[index];
  return (
    <div
      className={styles.letter}
      data-letter={hero.letter}
      style={{ "--index": index, "--hero-color": hero.color } as CSSProperties}
    >
      <svg className={styles.letterShadow} viewBox="0 0 300 340" aria-hidden="true">
        <path d={letterPaths[index]} fillRule="evenodd" />
      </svg>
      {Array.from({ length: 22 }, (_, layer) => (
        <svg
          key={layer}
          className={styles.depth}
          viewBox="0 0 300 340"
          aria-hidden="true"
          style={{ transform: `translateZ(${-66 + layer * 3}px)` }}
        >
          <path
            d={letterPaths[index]}
            fillRule="evenodd"
            fill={layer % 5 === 0 ? "#82715b" : layer > 17 ? "#6b5945" : "#332c24"}
            stroke={layer % 5 === 0 ? "#9a8261" : "#42372c"}
            strokeWidth="1"
          />
        </svg>
      ))}
      <svg className={styles.letterFace} viewBox="0 0 300 340" aria-hidden="true">
        <defs>
          <clipPath id={`veyrn-letter-${index}`}>
            <path d={letterPaths[index]} clipRule="evenodd" />
          </clipPath>
          <radialGradient id={`veyrn-aura-${index}`} cx=".55" cy=".3" r=".85">
            <stop stopColor={hero.glow} />
            <stop offset=".65" stopColor={hero.shade} />
            <stop offset="1" stopColor="#0c1013" />
          </radialGradient>
          <linearGradient id={`veyrn-light-${index}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#eee0be" stopOpacity=".15" />
            <stop offset=".42" stopColor={hero.color} stopOpacity=".03" />
            <stop offset="1" stopColor="#090908" stopOpacity=".4" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#veyrn-letter-${index})`}>
          <path d={letterPaths[index]} fill={`url(#veyrn-aura-${index})`} />
          <image
            href={`/images/veyrn/${hero.image}.webp`}
            x={hero.letterArt.x}
            y={hero.letterArt.y}
            width={hero.letterArt.size}
            height={hero.letterArt.size}
            preserveAspectRatio="xMidYMid meet"
          />
          <path d={letterPaths[index]} fill={`url(#veyrn-light-${index})`} />
          <path
            d="M0 86L300 32M0 88L300 34M0 269L300 215"
            stroke="#e4d2b2"
            strokeOpacity=".12"
            strokeWidth="1"
          />
        </g>
        <path
          d={letterPaths[index]}
          fill="none"
          stroke="#d1b991"
          strokeWidth="2.3"
          strokeOpacity=".8"
        />
        <path d={letterPaths[index]} fill="none" stroke={hero.color} strokeWidth=".7" />
      </svg>
    </div>
  );
}

export function VeyrnCinematicExperience() {
  const intro = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [assembled, setAssembled] = useState(false);
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const section = intro.current;
    const scene = stage.current;
    if (!section || !scene) return;
    const letters = [...scene.querySelectorAll<HTMLElement>("[data-letter]")];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let currentActive = -1;
    let currentAssembled = false;

    const render = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const w = scene.clientWidth;
      const h = scene.clientHeight;
      const reduced = motion.matches;
      const p = reduced ? 1 : clamp(-rect.top / Math.max(1, section.offsetHeight - h));
      const focus = Math.min(4, (p / 0.76) * 4);
      const gather = ease((p - 0.78) / 0.16);
      const width = Math.min(w * 0.71, h * (h < 600 ? 0.56 : 0.78), 650);
      const finalWidth = Math.min(w * 0.165, h * 0.3);
      const nextActive = Math.min(4, Math.round(focus));
      const nextAssembled = gather > 0.6;
      if (nextActive !== currentActive) {
        setActive(nextActive);
        currentActive = nextActive;
      }
      if (nextAssembled !== currentAssembled) {
        setAssembled(nextAssembled);
        currentAssembled = nextAssembled;
      }
      scene.style.setProperty("--scroll-progress", String(p));
      scene.style.setProperty("--gather", String(gather));
      letters.forEach((letter, index) => {
        const distance = index - focus;
        const x = mix(
          distance * width * 1.5 + (w > 700 ? w * 0.065 : 0),
          (index - 2) * finalWidth * 1.1,
          gather
        );
        const y = mix(Math.abs(distance) * 35 - h * 0.035, -h * 0.015, gather);
        const scale = mix(
          1 - Math.min(Math.abs(distance), 1) * 0.12,
          finalWidth / width,
          gather
        );
        letter.style.width = `${width}px`;
        letter.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), 0) rotateX(${mix(48, 0, gather)}deg) rotateY(${mix(-20 + distance * 13, 0, gather)}deg) rotateZ(${mix(-24 + distance * 5, 0, gather)}deg) scale(${scale})`;
        letter.style.visibility =
          Math.abs(distance) > 1.6 && gather === 0 ? "hidden" : "visible";
        letter.style.zIndex = String(10 - Math.round(Math.abs(distance)));
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    section.dataset.enhanced = "true";
    render();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      delete section.dataset.enhanced;
    };
  }, []);

  const hero = heroes[active];
  const rosterHero = heroes[selected];

  function goToChapter(index: number) {
    const section = intro.current;
    const scene = stage.current;
    if (!section || !scene) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSelected(index);
      document.getElementById("heroes")?.scrollIntoView({ behavior: "instant" });
      return;
    }
    window.scrollTo({
      top: top + Math.max(0, section.offsetHeight - scene.clientHeight) * index * 0.19,
      behavior: "smooth"
    });
  }

  return (
    <main id="veyrn-experience" className={styles.page}>
      <a className={styles.skipLink} href="#veyrn-content">
        Skip to content
      </a>
      <section
        ref={intro}
        className={styles.intro}
        aria-label="Veyrn cinematic letter reveal"
      >
        <div
          ref={stage}
          className={styles.stage}
          style={{ "--chapter-color": hero.color } as CSSProperties}
        >
          <header className={styles.header}>
            <a
              href="#veyrn-content"
              className={styles.brand}
              aria-label="Veyrn — explore the demo"
            >
              <DemoLogo name="veyrn" />
            </a>
            <span className={styles.edition}>
              THE SKYFARERS <i /> VOL. 01
            </span>
            <Link href="/landing-pages" className={styles.galleryLink}>
              <ArrowLeft size={14} />
              <span>Back to gallery</span>
            </Link>
          </header>

          <div className={styles.stageLine} aria-hidden="true" />
          <div className={styles.ambient} aria-hidden="true" />
          <div className={styles.floor} aria-hidden="true" />
          <div className={styles.scene} aria-hidden="true">
            {heroes.map((h, i) => (
              <HeroLetter key={h.letter} index={i} />
            ))}
          </div>
          <div className={styles.sideNote} aria-hidden="true">
            THE KESTREL <span>FLIGHT LOG / 017</span>
          </div>
          <span className={styles.coordinate} aria-hidden="true">
            5 SKYFARERS.
            <br />
            ONE AIRSHIP.
          </span>

          <div className={styles.chapter} data-assembled={assembled}>
            <p className={styles.eyebrow}>
              <span />
              {assembled
                ? "THE LAST AIRSHIP"
                : `${String(active + 1).padStart(2, "0")} / ${hero.attribute.toUpperCase()}`}
            </p>
            <h1>{assembled ? "FIND THE LOST SKY." : hero.name.toUpperCase()}</h1>
            <p className={styles.chapterSub}>
              {assembled
                ? "Five strangers aboard a city’s last airship."
                : hero.title}
            </p>
          </div>
          <div className={styles.chapterRail} aria-label="Jump to a letter">
            {heroes.map((h, index) => (
              <button
                key={h.letter}
                onClick={() => goToChapter(index)}
                aria-label={`Reveal ${h.letter} — ${h.name}`}
                aria-current={active === index && !assembled ? "step" : undefined}
              >
                <span>{h.letter}</span>
                <i />
              </button>
            ))}
          </div>
          <div className={styles.scrollHint}>
            <span>{assembled ? "ENTER THE WORLD" : "SCROLL TO REVEAL"}</span>
            <ArrowDown size={17} />
          </div>
          <div className={styles.stageFooter}>
            <span>THE LOST SKY</span>
            <a href="#veyrn-content">
              Skip intro <ArrowDown size={12} />
            </a>
            <span>
              {assembled ? "VEYRN" : `${String(active + 1).padStart(2, "0")} — 05`}
            </span>
          </div>
          <div className={styles.progress} aria-hidden="true" />
        </div>
      </section>

      <section id="veyrn-content" className={styles.manifesto}>
        <div className={styles.worldMedia} aria-hidden="true" />
        <div className={styles.sectionTop}>
          <p className={styles.eyebrow}>01 / THE WORLD</p>
          <span>THE DRIFTING ISLES</span>
        </div>
        <div className={styles.manifestoGrid}>
          <h2>
            A CITY
            <br />ABOVE
            <br />
            <em>
              THE
              <br />
              STORM.
            </em>
          </h2>
          <div className={styles.manifestoAside}>
            <Image src="/images/brands/veyrn.svg" width={156} height={46} alt="Veyrn" unoptimized />
            <p>The islands are falling.</p>
            <p>
              Every night another light slips below the clouds. Guide the last airship through the storm to find the engine that once held Veyrn in the sky.
            </p>
            <a href="#heroes" className={styles.textLink}>
              Meet the crew <ArrowDown size={18} />
            </a>
            <span className={styles.demoNote}>CONCEPT PREVIEW / DEMO CONTENT</span>
          </div>
        </div>
      </section>

      <section id="heroes" className={styles.roster}>
        <div className={styles.sectionTop}>
          <p className={styles.eyebrow}>02 / THE CREW</p>
          <span>ABOARD THE KESTREL</span>
        </div>
        <div className={styles.rosterHeading}>
          <h2>
            ONE SHIP.
            <br />
            <em>FIVE VOICES.</em>
          </h2>
          <span>
            SELECT A CREW MEMBER
            <br />
            FOR THEIR FIELD NOTES.
          </span>
        </div>
        <div className={styles.rosterGrid}>
          <div
            className={styles.rosterList}
            role="tablist"
            aria-label="Explore the crew"
            aria-orientation="vertical"
          >
            {heroes.map((h, index) => (
              <button
                key={h.name}
                id={`hero-tab-${index}`}
                role="tab"
                aria-selected={selected === index}
                aria-controls="hero-panel"
                tabIndex={selected === index ? 0 : -1}
                onClick={() => setSelected(index)}
                onKeyDown={(event) => {
                  const direction =
                    event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
                  if (direction || event.key === "Home" || event.key === "End") {
                    event.preventDefault();
                    const next =
                      event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? 4
                          : (selected + direction + 5) % 5;
                    setSelected(next);
                    document.getElementById(`hero-tab-${next}`)?.focus();
                  }
                }}
              >
                <span>0{index + 1}</span>
                <strong>{h.name}</strong>
                <ArrowUpRight size={22} />
              </button>
            ))}
          </div>
          <div
            id="hero-panel"
            role="tabpanel"
            aria-labelledby={`hero-tab-${selected}`}
            tabIndex={0}
            className={styles.heroPanel}
            style={
              {
                "--hero-color": rosterHero.color,
                "--hero-shade": rosterHero.shade,
                "--hero-glow": rosterHero.glow
              } as CSSProperties
            }
          >
            <Image
              key={rosterHero.image}
              src={`/images/veyrn/${rosterHero.image}.webp`}
              width={510}
              height={510}
              alt={`${rosterHero.name} from Veyrn`}
              unoptimized
            />
            <span className={styles.heroAttribute}>
              <Crosshair size={14} />
              {rosterHero.attribute}
            </span>
            <div className={styles.heroCaption}>
              <p>{rosterHero.role}</p>
              <h3>{rosterHero.quote}</h3>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.battle} id="the-battle">
        <p className={styles.eyebrow}>03 / THE NEXT CHAPTER</p>
        <span className={styles.battleRune} aria-hidden="true">
          V
        </span>
        <h2>
          WHERE WILL
          <br />
          YOUR STORY
          <br />
          <em>TAKE YOU?</em>
        </h2>
        <p>
          Your next chapter belongs here.
          <br />A launch, a community, a new way to play.
        </p>
        <Link
          href="/start-project?package=landing-page&source=product-3d-launch&design=Veyrn"
          className={styles.cta}
        >
          Build your own world <ArrowUpRight size={20} />
        </Link>
        <span className={styles.demoNote}>
          A LANDING PAGE CONCEPT BY GRIDSPELL STUDIO
        </span>
      </section>
      <footer className={styles.footer}>
        <a href="#veyrn-experience" className={styles.brand}>
          <DemoLogo name="veyrn" />
        </a>
        <p>
          Veyrn is a fictional game concept by GridSpell Studio.
        </p>
        <a href="#veyrn-experience">
          Back to top <ChevronUp size={15} />
        </a>
      </footer>
    </main>
  );
}

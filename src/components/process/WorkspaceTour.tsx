"use client";

import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./WorkspaceTour.module.css";

const screens = [
  {
    id: "welcome",
    title: "Your first visit",
    alt: "Welcome screen with Start a project request and See packages",
    text: "Compare packages or start a request right from your workspace."
  },
  {
    id: "new-request",
    title: "Project brief",
    alt: "New project request form with project type, package, budget and timeline",
    text: "Choose a project type, budget and timeline. We’ll reply in the request thread."
  },
  {
    id: "home",
    title: "Home",
    alt: "An active project at 64% with three items on the client’s to-do list",
    text: "Once work starts, Home shows your current project and the decisions waiting for you."
  },
  {
    id: "projects",
    title: "Projects",
    alt: "Projects list showing a website in progress and a completed brand refresh",
    text: "See which projects are live and check the target launch date for work in progress."
  },
  {
    id: "timeline",
    title: "Project timeline",
    alt: "Northline Coffee website progress and project phases",
    text: "Open a project to follow each phase and see when the next milestone is due."
  },
  {
    id: "to-do",
    title: "To do",
    alt: "Open task to send product photos with Start task and Mark complete actions",
    text: "Check due dates, mark tasks complete and find proposals that need your attention."
  },
  {
    id: "messages",
    title: "Messages",
    alt: "Project conversation with a message that the homepage is ready for review",
    text: "Select your project to ask a question or read the latest update from GridSpell."
  },
  {
    id: "review",
    title: "Approvals",
    alt: "Homepage review with an optional note, Approve and Request changes",
    text: "Open Approvals under To do. Sign off on a design or tell us what to change."
  }
];

export function WorkspaceTour() {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  const screen = screens[index];
  const source = "/images/portal-tour/" + screen.id;

  function move(direction: number) {
    setIndex((current) => (current + direction + screens.length) % screens.length);
  }

  const picture = (
    <picture
      onTouchStart={(event) => {
        touch.current = event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const end = event.changedTouches[0];
        const distance = end.clientX - start.clientX;
        if (
          Math.abs(distance) > Math.max(48, Math.abs(end.clientY - start.clientY) * 2)
        ) {
          move(distance < 0 ? 1 : -1);
        }
      }}
    >
      <source media="(max-width: 639px)" srcSet={source + "-mobile.webp"} />
      <Image
        src={source + "-desktop.webp"}
        width={1280}
        height={screen.id === "new-request" ? 790 : 740}
        alt={screen.alt}
        unoptimized
        loading="eager"
      />
    </picture>
  );

  const controls = (
    <div className={styles.controls}>
      <button type="button" aria-label="Previous screen" onClick={() => move(-1)}>
        <ArrowLeft size={19} aria-hidden />
      </button>
      <div aria-live="polite" aria-atomic="true">
        <h2>
          <span>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(screens.length).padStart(2, "0")}
          </span>
          {screen.title}
        </h2>
        <p>{screen.text}</p>
      </div>
      <button type="button" aria-label="Next screen" onClick={() => move(1)}>
        <ArrowRight size={19} aria-hidden />
      </button>
    </div>
  );

  return (
    <section
      id="client-workspace"
      aria-label="Client workspace tour"
      aria-roledescription="carousel"
      className={styles.tour}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <button
        type="button"
        className={styles.frame}
        aria-label={"Expand " + screen.title + " screenshot"}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span className={styles.bar}>
          <span className={styles.lights} aria-hidden />
          Client workspace
          <Maximize2 size={16} aria-hidden />
        </span>
        {picture}
      </button>
      <div className={styles.track} role="group" aria-label="Choose a workspace screen">
        {screens.map(({ id, title }, i) => (
          <button
            type="button"
            key={id}
            aria-label={title}
            title={title}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      {controls}
      <dialog ref={dialog} className={styles.dialog} aria-label="Expanded workspace tour">
        <button
          type="button"
          className={styles.close}
          aria-label="Close preview"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} aria-hidden />
        </button>
        {picture}
        {controls}
      </dialog>
    </section>
  );
}

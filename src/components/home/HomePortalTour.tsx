"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState, type Ref } from "react";
import { ArrowUpRight, FolderKanban, LayoutDashboard, ListTodo, Maximize, MessageSquareText, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import styles from "./HomeShowcase.module.css";

const views = [
  {
    id: "home",
    label: "Home",
    icon: LayoutDashboard,
    title: "See where things stand.",
    detail: "Home shows your current project, anything that needs your attention, and recent requests.",
    alt: "Client Home screen with project progress and the To do list"
  },
  {
    id: "projects",
    label: "Projects",
    icon: FolderKanban,
    title: "Check your project’s progress.",
    detail: "See the status and target launch date, then open a project for its timeline and milestones.",
    alt: "Projects screen showing the progress and launch dates for two projects"
  },
  {
    id: "to-do",
    label: "To do",
    icon: ListTodo,
    title: "Find your next action.",
    detail: "Use Tasks, Approvals, and Proposals to share what we need, review work, or respond to a proposal.",
    alt: "To do screen with tabs for Tasks, Approvals, and Proposals and an open task"
  },
  {
    id: "messages",
    label: "Messages",
    icon: MessageSquareText,
    title: "Pick up the conversation.",
    detail: "Open a project conversation to ask a question or send feedback. Before work starts, replies stay on the request.",
    alt: "Messages screen showing a project conversation and a message from GridSpell"
  }
] as const;

function PortalScreenshot({ view }: { view: (typeof views)[number] }) {
  return (
    <picture className={styles.portalScreenshot}>
      <source media="(max-width: 639px)" srcSet={`/images/portal-tour/${view.id}-mobile.webp`} />
      <Image
        src={`/images/portal-tour/${view.id}-desktop.webp`}
        alt={view.alt}
        width={1280}
        height={740}
        unoptimized
      />
    </picture>
  );
}

export function HomePortalTour({
  anchor,
  headingRef
}: {
  anchor?: string;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const previewId = useId();
  const dialogId = useId();
  const view = views[current];

  return (
    <Container className={styles.tour} id={anchor} tabIndex={anchor ? -1 : undefined}>
      <div className={styles.tourCopy}>
        <p className={styles.sectionLabel}>The GridSpell client portal</p>
        <h2 id={headingId} ref={headingRef} tabIndex={headingRef ? -1 : undefined}>Your project.<br />One workspace.</h2>
        <p>Send your brief, follow the work, and keep in touch with GridSpell from your account.</p>

        <div role="group" aria-label="Client portal screens" className={styles.tourButtons}>
          {views.map(({ id, icon: Icon, label }, index) => (
            <button
              key={id}
              type="button"
              aria-controls={previewId}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <div className={styles.tourExplanation} aria-live="polite">
          <h3>{view.title}</h3>
          <p>{view.detail}</p>
        </div>
        <Link href="/portal" className={styles.textLink}>
          Sign in to your portal <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <figure id={previewId} className={styles.tourFrame} aria-labelledby={headingId}>
        <div className={styles.previewBar}>
          <span>{view.label}</span>
          <span>Sample project</span>
        </div>
        <PortalScreenshot view={view} />
        <figcaption className={styles.tourCaption}>
          <span>Actual client portal</span>
          <button type="button" onClick={() => dialog.current?.showModal()}>
            <Maximize size={15} aria-hidden="true" /> Enlarge screenshot
          </button>
        </figcaption>
      </figure>

      <dialog ref={dialog} className={styles.tourDialog} aria-labelledby={dialogId}>
        <div className={styles.dialogBar}>
          <h3 id={dialogId}>{view.label} · GridSpell client portal</h3>
          <form method="dialog">
            <button type="submit" aria-label="Close screenshot"><X size={20} aria-hidden="true" /></button>
          </form>
        </div>
        <PortalScreenshot view={view} />
      </dialog>
    </Container>
  );
}

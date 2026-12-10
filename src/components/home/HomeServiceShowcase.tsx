"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type Ref } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Database,
  FileText,
  UsersRound
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { homeOfferings } from "./homeOfferings";
import styles from "./HomeShowcase.module.css";

const automationSteps = [
  { icon: FileText, label: "Collect the inquiry", detail: "A customer submits a quote form." },
  { icon: Database, label: "Save the brief", detail: "Keep contact and project details together." },
  { icon: Bell, label: "Notify your team", detail: "Email the details needed for follow-up." }
];

const bookingTools = [
  { icon: CalendarDays, label: "Customer booking", detail: "Choose an available time and book online." },
  { icon: Database, label: "Shared schedule", detail: "Keep appointments and availability in one place." },
  { icon: UsersRound, label: "Team access", detail: "Let authorized staff manage the calendar." }
];

export function HomeServiceShowcase({
  anchor,
  headingRef,
  onExplorePortal
}: {
  anchor?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  onExplorePortal?: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const panelId = useId();
  const mode = homeOfferings[selected];

  return (
    <Container className={styles.services} id={anchor} tabIndex={anchor ? -1 : undefined}>
      <div className={styles.serviceIndex}>
        <h2 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>What we build.</h2>
        <div className={styles.modeButtons} role="group" aria-label="Explore GridSpell services">
          {homeOfferings.map(({ id, label, icon: Icon }, index) => (
            <button
              key={id}
              type="button"
              aria-controls={panelId}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
              <ArrowRight className={styles.modeArrow} size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
        <Link href="/services" className={styles.textLink}>
          View all services <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div id={panelId} className={styles.modePanel}>
        {mode.id === "websites" ? (
          <figure>
            <figcaption className={styles.previewBar}><span>DESA Foam Insulation</span><span>Website redesign</span></figcaption>
            <Image
              src="/images/work/desa-foam-insulation-home.webp"
              alt="DESA Foam Insulation homepage with a quote call to action"
              width={1890}
              height={867}
              sizes="(max-width: 1023px) 100vw, 55vw"
              className={styles.servicePreview}
            />
          </figure>
        ) : null}
        {mode.id === "portals" ? (
          <figure>
            <figcaption className={styles.previewBar}><span>GridSpell client portal</span><span>Sample project</span></figcaption>
            <Image
              src="/images/portal-tour/home-desktop.webp"
              alt="GridSpell client Home screen with project progress, To do, and recent requests"
              width={1280}
              height={740}
              unoptimized
              className={styles.servicePreview}
            />
          </figure>
        ) : null}
        {mode.id === "automation" || mode.id === "systems" ? (
          <div>
            <div className={styles.previewBar}>
              <span>{mode.id === "automation" ? "Quote request workflow" : "Appointment booking app"}</span>
              <span>Example</span>
            </div>
            <ol className={styles.exampleSteps}>
              {(mode.id === "automation" ? automationSteps : bookingTools).map(({ icon: Icon, detail, label }) => (
                <li key={label}>
                  <Icon size={18} aria-hidden="true" />
                  <div><strong>{label}</strong><p>{detail}</p></div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className={styles.modeInfo}>
          <div aria-live="polite">
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
          </div>
          {mode.id === "portals" ? (
            onExplorePortal ? (
              <button type="button" onClick={onExplorePortal} className={styles.textLink}>
                See the client portal <ArrowDown size={15} aria-hidden="true" />
              </button>
            ) : (
              <Link href="#client-portal-demo" className={styles.textLink}>
                See the client portal <ArrowDown size={15} aria-hidden="true" />
              </Link>
            )
          ) : (
            <Link
              href={mode.id === "websites" ? "/work/desa-foam-insulation" : mode.href}
              className={styles.textLink}
            >
              {mode.id === "websites" ? "View the case study" : mode.linkLabel}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </Container>
  );
}

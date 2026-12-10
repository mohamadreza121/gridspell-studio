"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { ArrowDown, ArrowUpRight, Bell, CalendarDays, Database, FileText, UsersRound } from "lucide-react";
import { homeOfferings } from "./homeOfferings";
import styles from "./HomeShowcase.module.css";

const automationSteps = [
  { icon: FileText, label: "Collect the inquiry", detail: "A customer submits a quote form." },
  { icon: Database, label: "Keep the details together", detail: "Save the contact information and project brief." },
  { icon: Bell, label: "Notify the right team", detail: "Send an email with the details needed to follow up." }
];

const bookingTools = [
  { icon: CalendarDays, label: "Customer booking", detail: "Choose an available time and book online." },
  { icon: Database, label: "Shared schedule", detail: "Keep appointments and availability in one place." },
  { icon: UsersRound, label: "Team access", detail: "Let authorized staff manage the calendar." }
];

export function HomeHeroModeShowcaseClient({ onExplorePortal }: { onExplorePortal?: () => void }) {
  const [selected, setSelected] = useState(0);
  const panelId = useId();
  const mode = homeOfferings[selected];

  return (
    <div className={styles.heroShowcase}>
      <div className={styles.modeButtons} role="group" aria-label="Explore GridSpell services">
        {homeOfferings.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            data-hero-mode={id}
            aria-controls={panelId}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>

      <div id={panelId} className={styles.modePanel} data-mode={mode.id}>
        {mode.id === "websites" ? (
          <>
            <div className={styles.previewBar}><span>DESA Foam Insulation</span><span>Website redesign</span></div>
            <Image
              src="/images/work/desa-foam-insulation-home.webp"
              alt="DESA Foam Insulation homepage with a quote call to action"
              width={1890}
              height={867}
              loading="eager"
              sizes="(max-width: 1023px) 100vw, 48vw"
              className={styles.heroPreview}
            />
          </>
        ) : null}
        {mode.id === "portals" ? (
          <>
            <div className={styles.previewBar}><span>GridSpell client portal</span><span>Sample project</span></div>
            <Image
              src="/images/portal-tour/home-desktop.webp"
              alt="GridSpell client Home screen with project progress, To do, and recent requests"
              width={1280}
              height={740}
              unoptimized
              className={styles.heroPreview}
            />
          </>
        ) : null}
        {mode.id === "automation" || mode.id === "systems" ? (
          <div className={styles.example}>
            <div className={styles.previewBar}>
              <span>{mode.id === "automation" ? "Quote request workflow" : "Appointment booking app"}</span>
              <span>Example</span>
            </div>
            <ol className={styles.exampleSteps} data-flow={mode.id === "automation"}>
              {(mode.id === "automation" ? automationSteps : bookingTools).map(({ icon: Icon, detail, label }) => (
                <li key={label}>
                  <Icon aria-hidden="true" />
                  <span><strong>{label}</strong><span>{detail}</span></span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <div className={styles.modeInfo}>
          <div aria-live="polite">
            <h2>{mode.title}</h2>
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
    </div>
  );
}

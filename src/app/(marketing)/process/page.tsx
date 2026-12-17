import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { WorkspaceTour } from "@/components/process/WorkspaceTour";
import { ActionLink } from "@/components/ui/ActionControl";
import { Container } from "@/components/ui/Container";
import { processSteps } from "@/config/process";
import { createPageMetadata } from "@/lib/metadata";
import styles from "./process.module.css";

export const metadata = createPageMetadata({
  title: "Web Design & Development Process",
  description:
    "Tour the GridSpell client workspace and see how to send a brief, track milestones, review designs and prepare for launch.",
  path: "/process"
});

export default function ProcessPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="process-title">
        <Container className={styles.layout}>
          <div className={styles.intro}>
            <h1 id="process-title">
              From brief <span>to launch.</span>
            </h1>
            <p>
              See how you’ll share your idea, follow progress and approve the work in your
              GridSpell workspace.
            </p>
            <div className={styles.actions}>
              <ActionLink href="/start-project">
                Start a project <ArrowUpRight size={16} aria-hidden />
              </ActionLink>
              <a href="#process-steps">
                View the steps <ArrowDown size={16} aria-hidden />
              </a>
            </div>
          </div>
          <WorkspaceTour />
        </Container>
      </section>

      <Container>
        <section
          id="process-steps"
          aria-labelledby="steps-title"
          className={styles.steps}
        >
          <h2 id="steps-title">How we work together.</h2>
          <ol>
            {processSteps.map(({ title, studio, client }, index) => (
              <li key={title}>
                <h3>
                  <span aria-hidden>0{index + 1}</span>
                  {title}
                </h3>
                <p>
                  <strong>GridSpell</strong>
                  {studio}
                </p>
                <p>
                  <strong>Your part</strong>
                  {client}
                </p>
              </li>
            ))}
          </ol>
          <Link className={styles.portal} href="/portal">
            Open your workspace <ArrowUpRight size={18} aria-hidden />
          </Link>
        </section>
      </Container>
    </main>
  );
}

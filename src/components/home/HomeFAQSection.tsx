"use client";

import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { Container } from "@/components/ui/Container";
import styles from "./HomeShowcase.module.css";

const homepageFaqs = [
  {
    question: "What does GridSpell build?",
    answer:
      "We build business websites, redesigns, landing pages, client portals, workflow automations, and custom web apps. You can start with the piece you need now and add to it as the business grows."
  },
  {
    question: "How much does a project usually cost?",
    answer:
      "Most projects begin within the package ranges shown on the pricing page. The final investment depends on scope, content, timeline, integrations, custom functionality, and the level of support required after launch."
  },
  {
    question: "How long does a project take?",
    answer:
      "A focused launch website can usually be completed within a few weeks. Larger redesigns, portals, dashboards, and custom systems take longer because strategy, interface states, integrations, testing, and launch planning all need more depth."
  },
  {
    question: "Can GridSpell rebuild my current website?",
    answer:
      "Yes. Existing websites can be restructured and redesigned with stronger service pages, clearer conversion paths, improved mobile layouts, SEO foundations, redirects, analytics, and a more reliable production setup."
  },
  {
    question: "How does the GridSpell client portal work?",
    answer:
      "Create an account to send a request and talk through your brief. Once work starts, use Projects to track progress, To do to review work and proposals, and Messages to stay in touch. Files, billing, and help are under More."
  },
  {
    question: "What do I need before starting?",
    answer:
      "A clear goal, your main services, target customers, rough budget, preferred timeline, current website if one exists, and a few visual references are enough to begin. The discovery process turns that information into a practical build plan."
  },
  {
    question: "Will the website be mobile-friendly and SEO-ready?",
    answer:
      "Yes. Responsive layouts, page structure, metadata, sitemap setup, performance work, accessibility basics, analytics readiness, and launch checks are treated as part of the build rather than optional finishing touches."
  },
  {
    question: "Do you offer support after launch?",
    answer:
      "Yes. Ongoing support can cover fixes, updates, content changes, monitoring, analytics review, new sections, conversion improvements, integrations, and the gradual expansion of the website into a larger digital system."
  }
] as const;

export function HomeFAQSection() {
  const [openIndex, setOpenIndex] = useState(-1);
  const sectionId = useId();

  return (
    <section className="home-faq-section home-story-section relative border-t border-white/[0.06] py-16 text-white sm:py-24">
      <Container className="grid max-w-[1500px] gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <div>
          <h2 className="max-w-[11ch] text-balance font-display text-[clamp(2.65rem,5.8vw,5.5rem)] font-semibold leading-[0.94] tracking-[-0.06em]">
            Common questions.
          </h2>
          <Link href="/start-project" className={`mt-4 ${styles.textLink}`}>
            Tell us about your project <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="min-w-0 border-t border-dotted border-white/30">
          {homepageFaqs.map(({ question, answer }, index) => {
            const isOpen = openIndex === index;
            const answerId = `${sectionId}-${index}`;

            return (
              <div key={question} className="border-b border-dotted border-white/30">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-3 py-3 text-left text-base font-medium text-white/85 hover:text-[#8be9ff] sm:text-lg"
                  >
                    {question}
                    {isOpen ? (
                      <Minus className="size-4 shrink-0 text-[#8be9ff]" aria-hidden="true" />
                    ) : (
                      <Plus className="size-4 shrink-0 text-[#8be9ff]" aria-hidden="true" />
                    )}
                  </button>
                </h3>
                <p id={answerId} hidden={!isOpen} className="max-w-xl pb-4 pr-8 text-sm leading-7 text-white/70">
                  {answer}
                </p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

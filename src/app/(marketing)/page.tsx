import type { Metadata } from "next";
import "@/app/home-performance.css";
import "@/app/home-speed-index.css";
import "@/app/home-story-polish.css";

import { HomeBackgroundBoundary } from "@/components/home/HomeBackgroundBoundary";
import { HomeDeferredSections } from "@/components/home/HomeDeferredSections";
import { HomeExperience } from "@/components/home/HomeExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "GridSpell Studio — Websites, Client Portals & Custom Web Apps",
  description:
    "GridSpell builds custom websites, client portals, workflow automations, and web applications for businesses. Explore our work and see how the client portal works.",
  path: "/"
});

export default function HomePage() {
  return (
    <main id="main-content">
      <HomeBackgroundBoundary />
      <HomeExperience />
      <HomeDeferredSections />
    </main>
  );
}

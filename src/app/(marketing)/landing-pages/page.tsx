import type { Metadata } from "next";
import { LandingPageGalleryExperience } from "@/components/landing-pages/LandingPageGalleryExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Landing Page Gallery — 12 Interactive Demos",
  description:
    "Explore twelve landing pages for bookings, product launches, events and more. Try the demos and choose a design for your project.",
  path: "/landing-pages"
});

export default function LandingPagesPage() {
  return <LandingPageGalleryExperience />;
}

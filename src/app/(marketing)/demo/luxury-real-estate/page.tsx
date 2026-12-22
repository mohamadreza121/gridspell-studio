import type { Metadata } from "next";

import { LuxuryRealEstateExperience } from "@/components/landing-pages/LuxuryRealEstateExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  icons: null,
  ...createPageMetadata({
    title: "Morrow Private Realty — Luxury Real Estate Landing Page Demo",
    description:
      "A cinematic luxury real estate landing page with a video-led hero, curated residences, lifestyle storytelling, private advisory, and showing-focused calls to action.",
    path: "/demo/luxury-real-estate",
    image: "/landing-page-screenshots/luxury-real-estate.jpg",
    imageAlt: "Morrow Private Realty landing page demo"
  })
};

export default function LuxuryRealEstateDemoPage() {
  return <LuxuryRealEstateExperience />;
}

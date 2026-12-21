import type { Metadata } from "next";

import { DentalTrustExperience } from "@/components/landing-pages/DentalTrustExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  icons: null,
  ...createPageMetadata({
    title: "LUMA Dental — Modern Dental Landing Page Demo",
    description:
      "A modern dental landing page demo with a cinematic patient-experience video, trust-focused services, doctor credibility, reviews, and a clean appointment flow.",
    path: "/demo/dental-trust",
    image: "/landing-page-screenshots/dental-trust.jpg",
    imageAlt: "Luma Dental landing page demo"
  })
};

export default function DentalTrustDemoPage() {
  return <DentalTrustExperience />;
}

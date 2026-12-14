import type { Metadata } from "next";

import { GalleryTightTopSpacing } from "@/components/landing-pages/GalleryTightTopSpacing";
import { LandingGalleryWorkExperience } from "@/components/work/LandingGalleryWorkExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Landing Page Gallery",
  description:
    "Browse twelve landing page designs, try the demos and choose a direction for your project.",
  path: "/work/landing-page-gallery",
  image: "/work/landing-page-gallery/opengraph-image",
  imageAlt: "GridSpell landing page gallery"
});

export default function LandingPageGalleryWorkPage() {
  return (
    <GalleryTightTopSpacing>
      <LandingGalleryWorkExperience />
    </GalleryTightTopSpacing>
  );
}

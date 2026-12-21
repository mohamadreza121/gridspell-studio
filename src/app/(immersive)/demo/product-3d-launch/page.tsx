import type { Metadata } from "next";

import { VeyrnCinematicExperience } from "@/components/landing-pages/VeyrnCinematicExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  icons: null,
  ...createPageMetadata({
    title: "Veyrn — The Lost Sky | Cinematic Demo",
    description:
      "Meet the five explorers of Veyrn in a cinematic game concept with a scroll-driven title reveal and an interactive crew gallery.",
    path: "/demo/product-3d-launch",
    image: "/landing-page-screenshots/product-3d-launch.jpg",
    imageAlt: "Veyrn landing page demo"
  })
};

export default function Product3DLaunchDemoPage() {
  return <VeyrnCinematicExperience />;
}

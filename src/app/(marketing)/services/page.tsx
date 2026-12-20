import type { Metadata } from "next";
import "@/app/services-scene-fixes.css";

import { ServicesExperienceBoundary } from "@/components/services/ServicesExperienceBoundary";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Web Design & Development Services",
  description:
    "Explore websites, landing pages, dashboards, online booking and web apps, plus monthly maintenance, local SEO, content, Google Ads, analytics and support.",
  path: "/services",
  image: "/services/opengraph-image",
  imageAlt: "GridSpell web design and development services"
});

export default function Page() {
  return <ServicesExperienceBoundary />;
}

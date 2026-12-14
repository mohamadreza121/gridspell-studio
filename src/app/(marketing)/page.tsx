import type { Metadata } from "next";

import { HomeExperience } from "@/components/home/HomeExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "GridSpell Studio — Websites, Business Dashboards & Custom Web Apps",
  description:
    "GridSpell Studio designs and builds websites, business dashboards, and custom web apps. Browse our website catalog and try dashboard and automation examples.",
  path: "/"
});

export default function HomePage() {
  return (
    <main id="main-content">
      <HomeExperience />
    </main>
  );
}

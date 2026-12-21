import type { Metadata } from "next";

import { EventLaunchExperienceV2 } from "@/components/landing-pages/EventLaunchExperienceV2";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  icons: null,
  ...createPageMetadata({
    title: "SIGNAL LIVE — Modern Event Launch Landing Page Demo",
    description:
      "A vibrant modern event landing page with a live countdown, immersive event imagery, speakers, an interactive schedule, ticket tiers, and a high-energy registration flow.",
    path: "/demo/event-launch",
    image: "/landing-page-screenshots/event-launch.jpg",
    imageAlt: "Signal Live landing page demo"
  })
};

export default function EventLaunchDemoPage() {
  return <EventLaunchExperienceV2 />;
}

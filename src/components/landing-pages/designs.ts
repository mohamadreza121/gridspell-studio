import type { CSSProperties } from "react";
import {
  AudioLines,
  Building2,
  Dumbbell,
  Flower2,
  Gem,
  HardHat,
  HeartPulse,
  Landmark,
  PanelsTopLeft,
  PenTool,
  Utensils,
  Zap,
  type LucideIcon
} from "lucide-react";
import { landingPageConcepts } from "@/config/landing-pages";

function theme(
  name: string,
  icon: LucideIcon,
  bloom: string,
  accent: string,
  highlight: string,
  caption: string
) {
  return {
    name,
    icon,
    colors: { "--bloom": bloom, "--accent": accent, "--highlight": highlight } as CSSProperties,
    caption
  };
}

const themes: Record<string, ReturnType<typeof theme>> = {
  "event-launch": theme(
    "Signal Live",
    AudioLines,
    "#8d46ff",
    "#fa91a5",
    "#e0ff44",
    "A concert-sized opening leads into the speaker lineup, schedule and ticket options."
  ),
  "beauty-booking": theme(
    "Sora",
    Flower2,
    "#dc6f63",
    "#ffc3ae",
    "#f8a5cc",
    "Browse treatments and prices, meet the artists and book a visit."
  ),
  "ecommerce-drop": theme(
    "Pulse Drip",
    Zap,
    "#a5df09",
    "#d8ff50",
    "#b595ff",
    "Pick a flavour to see the can change, then build a custom pack."
  ),
  "contractor-pro": theme(
    "TrueNorth",
    HardHat,
    "#2C99D6",
    "#eb2f33",
    "#F8FAFC",
    "Slide from framing to finishes, check the service area and price a sample renovation."
  ),
  "saas-modern": theme(
    "FlowPilot AI",
    PanelsTopLeft,
    "#006da8",
    "#6fe8f2",
    "#c3a4ff",
    "Show the software in action before visitors compare plans and sign up."
  ),
  "restaurant-local": theme(
    "Casa Ember",
    Utensils,
    "#d44417",
    "#ff965e",
    "#ffe2a2",
    "A menu you can flip through, with hours, directions and reservations close at hand."
  ),
  "product-3d-launch": theme(
    "Dota 2",
    Gem,
    "#b43316",
    "#ff855f",
    "#ead7ae",
    "Scroll through a cinematic title reveal and explore an interactive character collection."
  ),
  "luxury-real-estate": theme(
    "Morrow",
    Building2,
    "#48749b",
    "#a3d8fc",
    "#efd19d",
    "Tour featured homes and neighbourhoods, then request a private showing."
  ),
  "dental-trust": theme(
    "Luma",
    HeartPulse,
    "#12947a",
    "#91f1d3",
    "#c8eddc",
    "Help new patients explore the clinic, read reviews and book their first visit."
  ),
  "fitness-coach": theme(
    "Volt",
    Dumbbell,
    "#304fef",
    "#cfff36",
    "#80baff",
    "Show potential clients how training works and invite them to apply for coaching."
  ),
  "law-firm-classic": theme(
    "Alder & Finch",
    Landmark,
    "#ac2e40",
    "#ffad98",
    "#e9ca90",
    "Guide prospective clients from a legal question to the right practice area and a consultation."
  ),
  "creator-brand": theme(
    "Nora Vale",
    PenTool,
    "#ce8207",
    "#ffcd65",
    "#ef996d",
    "Bring selected work, creative services and a newsletter together under one name."
  )
};

export const landingDesigns = landingPageConcepts.map((concept) => ({
  ...concept,
  ...themes[concept.slug]
}));

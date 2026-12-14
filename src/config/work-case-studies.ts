export type CaseStudyDevice = {
  id: string;
  device: "laptop" | "tablet" | "phone";
  eyebrow: string;
  title: string;
  description: string;
  videoSrc: string;
  posterSrc?: string;
  videoWidth: number;
  videoHeight: number;
};

export type WorkCaseStudy = {
  slug: string;
  client: string;
  category: string;
  headline: string;
  summary: string;
  overview: string;
  liveUrl?: string;
  devices: CaseStudyDevice[];
};

export const workCaseStudies: WorkCaseStudy[] = [
  {
    slug: "pure-timepieces",
    client: "Pure Timepieces",
    category: "Luxury commerce · Editorial experience",
    headline: "A cinematic digital experience for a luxury watch brand.",
    summary:
      "This concept focuses on premium presentation, editorial pacing, and luxury product storytelling.",
    overview:
      "The experience is designed to feel refined, calm, and exclusive — giving the brand a stronger visual language and a more elevated product-browsing flow.",
    liveUrl: "https://pure-timepieces-redesign.vercel.app/",
    devices: [
      {
        id: "desktop",
        device: "laptop",
        eyebrow: "Desktop experience",
        title: "Editorial pacing with a cinematic visual rhythm.",
        description:
          "The desktop version creates an immersive hero moment and gives the collection space to feel expensive and deliberate.",
        videoSrc: "/videos/case-studies/pure-timepieces/laptop.mp4",
        videoWidth: 1888,
        videoHeight: 870
      },
      {
        id: "tablet",
        device: "tablet",
        eyebrow: "Tablet experience",
        title: "Luxury browsing optimized for an in-between screen size.",
        description:
          "The tablet adaptation keeps the premium layout language while simplifying the visual density for touch interaction.",
        videoSrc: "/videos/case-studies/pure-timepieces/tablet.mp4",
        videoWidth: 1438,
        videoHeight: 870
      },
      {
        id: "phone",
        device: "phone",
        eyebrow: "Mobile experience",
        title: "A compact luxury experience with stronger focus and clarity.",
        description:
          "The mobile version centers on product clarity, elegant spacing, and a more direct shopping-style browsing path.",
        videoSrc: "/videos/case-studies/pure-timepieces/phone.mp4",
        videoWidth: 495,
        videoHeight: 765
      }
    ]
  },
  {
    slug: "landing-page-gallery",
    client: "GridSpell Landing Page Gallery",
    category: "Landing pages · Design showroom",
    headline: "A showroom that turns landing page styles into project-ready choices.",
    summary:
      "The landing page gallery gives prospects a faster way to understand what GridSpell can build, compare styles, and choose a starting point before submitting a project brief.",
    overview:
      "Instead of selling landing pages with only words, the gallery presents visual concepts by industry, style, and goal. Each card is designed to help a client say, 'I want something like this,' while keeping the final project custom to their brand.",
    liveUrl: "/landing-pages",
    devices: []
  }
];

export type PricingPackageId = "starter" | "launch" | "growth" | "custom";

const dollars = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  maximumFractionDigits: 0
});

export function fromPrice(amount: number) {
  return `From CAD ${dollars.format(amount)}`;
}

function pricing(startingPrice: number, estimateHigh: number | null) {
  const low = dollars.format(startingPrice);
  return {
    startingPrice,
    estimateHigh,
    price: fromPrice(startingPrice),
    range: estimateHigh === null ? `${low}+` : `${low}–${dollars.format(estimateHigh)}`
  };
}

export const packagePrices = {
  starter: pricing(495, 895),
  launch: pricing(995, 1695),
  growth: pricing(2495, 3995),
  custom: pricing(3995, null)
} satisfies Record<PricingPackageId, ReturnType<typeof pricing>>;

export const addOnPrices = {
  "additional-page": 125,
  copywriting: 425,
  reviews: 150,
  multilingual: 295,
  motion: 325,
  "brand-refinement": 295
} as const;

export const monthlyCareRates = { essential: 65, growth: 129, custom: 259 } as const;

export const carePrices = {
  essential: `CAD ${dollars.format(monthlyCareRates.essential)}/mo`,
  growth: `CAD ${dollars.format(monthlyCareRates.growth)}/mo`,
  custom: `CAD ${dollars.format(monthlyCareRates.custom)}+/mo`
} as const;

export function startProjectHref(item: PricingPackage) {
  const params = new URLSearchParams({
    package: item.id,
    estimateLow: String(item.startingPrice),
    timeline: item.timeline
  });
  if (item.estimateHigh !== null) params.set("estimateHigh", String(item.estimateHigh));
  return `/start-project?${params}`;
}

export type PricingPackage = ReturnType<typeof pricing> & {
  id: PricingPackageId;
  name: string;
  eyebrow: string;
  timeline: string;
  summary: string;
  bestFor: string;
  highlighted: boolean;
  features: readonly string[];
  fullFeatures: readonly string[];
  example: string;
  exclusions: readonly string[];
};

export const packages: readonly PricingPackage[] = [
  {
    id: "starter",
    name: "Starter",
    eyebrow: "Simple launch",
    ...packagePrices.starter,
    timeline: "1–2 weeks",
    summary:
      "A focused one-page website or landing page for businesses that need a clean, professional online presence fast.",
    bestFor:
      "New businesses, personal brands, campaign pages, MVPs, and simple service offers that need one strong page instead of a full site.",
    highlighted: false,
    features: [
      "One custom landing page",
      "Responsive design",
      "Contact or lead form",
      "Basic SEO setup",
      "Analytics setup",
      "7 days of post-launch support"
    ],
    fullFeatures: [
      "One custom landing page or focused one-page website",
      "Simple content structure and conversion-focused section order",
      "Responsive design for desktop, tablet, and phone",
      "Contact, quote, or lead form",
      "Basic on-page SEO and metadata setup",
      "Analytics setup and launch support",
      "One structured revision round",
      "Seven days of post-launch support"
    ],
    example:
      "A single-page launch site for a new service, campaign, personal brand, or simple offer with hero, proof, service details, FAQ, and contact sections.",
    exclusions: [
      "Multi-page website architecture",
      "CMS or blog setup",
      "Complex booking, CRM, or automation workflows",
      "Custom dashboards or authenticated areas"
    ]
  },
  {
    id: "launch",
    name: "Launch",
    eyebrow: "Professional foundation",
    ...packagePrices.launch,
    timeline: "3–4 weeks",
    summary:
      "A focused, custom multi-page website for a small business that needs to look credible and convert the right visitors.",
    bestFor:
      "Service businesses, consultants, and growing teams that need a professional 3–5 page website instead of a one-page launch.",
    highlighted: false,
    features: [
      "Up to 5 strategic pages",
      "Custom responsive design",
      "Contact or estimate form",
      "Technical SEO foundations",
      "Analytics and launch setup",
      "14 days of post-launch support"
    ],
    fullFeatures: [
      "Discovery and content planning session",
      "Custom interface direction—no purchased template",
      "Up to five core pages with responsive layouts",
      "Contact, inquiry, or estimate form",
      "Performance, accessibility, and technical SEO pass",
      "Google Analytics and Search Console foundations",
      "Two structured revision rounds",
      "Deployment and launch support"
    ],
    example:
      "A five-page service-business website with Home, About, Services, Projects, and Contact pages plus a conversion-focused inquiry form.",
    exclusions: [
      "Large content migrations",
      "Custom dashboards or authenticated areas",
      "Complex third-party workflows",
      "Ongoing copywriting or photography"
    ]
  },
  {
    id: "growth",
    name: "Growth",
    eyebrow: "Conversion and scale",
    ...packagePrices.growth,
    timeline: "5–7 weeks",
    summary:
      "A deeper sales-focused website with stronger content structure, editable sections, and practical business integrations.",
    bestFor:
      "Established service businesses that need service pages, blog or insights, reviews, booking, CRM routing, and tracked lead generation.",
    highlighted: true,
    features: [
      "Up to 10 strategic pages",
      "Custom design system",
      "CMS or editable content",
      "Booking or CRM integration",
      "Conversion tracking",
      "30 days of post-launch support"
    ],
    fullFeatures: [
      "Strategy, sitemap, and conversion planning",
      "Custom design system and reusable page sections",
      "Up to ten strategic pages",
      "CMS, blog, insights, or project portfolio setup",
      "Booking, CRM, reviews, or marketing integration",
      "Advanced forms and lead-routing workflows",
      "Analytics events and conversion tracking",
      "Three structured revision rounds",
      "Deployment, training, and 30-day support window"
    ],
    example:
      "A ten-page local-service website with service detail pages, a project gallery, reviews, editable content, booking, CRM routing, and tracked lead conversions.",
    exclusions: [
      "Full ecommerce catalogues",
      "Authenticated client portals",
      "Complex multi-role permissions",
      "Large custom software features"
    ]
  },
  {
    id: "custom",
    name: "Custom",
    eyebrow: "Platform and automation",
    ...packagePrices.custom,
    timeline: "8+ weeks",
    summary:
      "A custom digital product for businesses that need portals, dashboards, automation, data, or complex integrations.",
    bestFor:
      "Teams building a client portal, internal tool, membership experience, custom workflow, or full-stack web application.",
    highlighted: false,
    features: [
      "Custom feature scope",
      "Authentication and database",
      "Client or admin dashboard",
      "API and workflow integrations",
      "Advanced interaction design",
      "Priority launch support"
    ],
    fullFeatures: [
      "Paid discovery and technical architecture",
      "Custom information architecture and product flows",
      "Authentication, permissions, and account states",
      "Database design and secure server functionality",
      "Client portal, admin dashboard, or internal tooling",
      "Payments, document workflows, or automation",
      "Third-party APIs and operational integrations",
      "Testing, staged releases, and deployment planning",
      "Priority support through launch"
    ],
    example:
      "A secure client portal where customers can review projects, approve work, exchange files, track invoices, and communicate with the delivery team.",
    exclusions: [
      "Open-ended product development without an approved roadmap",
      "Third-party subscription and usage fees",
      "Native iOS or Android applications",
      "Unscoped data migrations"
    ]
  }
] as const;

// Recurring services are quoted separately from one-time builds.
export const monthlyServices = [
  { id: "maintenance", name: "Website maintenance", rate: monthlyCareRates.essential,
    detail: "Keep software current, monitor uptime and test your forms and backups.", sample: "Test the quote form and verify delivery" },
  { id: "local-seo", name: "Local SEO management", rate: 195,
    detail: "Update your Google Business Profile, review local searches and improve service pages.", sample: "Review local searches and update service areas" },
  { id: "content", name: "Website content updates", rate: 125,
    detail: "Send us new photos, prices or announcements. We’ll publish and check them on mobile.", sample: "Publish new project photos and check mobile layouts" },
  { id: "ads", name: "Google Ads management", rate: 245,
    detail: "Review search terms, refine targeting and track enquiries. Ad spend is separate.", sample: "Review search terms and exclude irrelevant clicks" },
  { id: "analytics", name: "Analytics and reporting", rate: 95,
    detail: "See where visitors came from, what they did and which channels generated enquiries.", sample: "Compare leads by source and recommend one change" },
  { id: "support", name: "Dashboard and application support", rate: 195,
    detail: "Monitor errors, troubleshoot integrations and fix issues in existing workflows.", sample: "Check data sync and investigate failed jobs" }
] as const;

export type MonthlyId = (typeof monthlyServices)[number]["id"];
export const monthlyType = "Monthly services";

export function monthlySelection(ids: readonly string[]) {
  const items = monthlyServices.filter(item => ids.includes(item.id));
  const total = items.reduce((sum, item) => sum + item.rate, 0);
  return { items, total, price: `CAD ${dollars.format(total)}/mo` };
}

export function monthlyBrief(ids: readonly MonthlyId[]) {
  return `/start-project?${new URLSearchParams({ projectType: monthlyType, monthly: ids.join(",") })}`;
}

export const bookingType = "Online booking system";
export const bookingSetupRate = 495;
export const bookingPrice = fromPrice(bookingSetupRate);
export const bookingBudget = `Booking setup — ${bookingPrice}`;
export const bookingHref = `/start-project?${new URLSearchParams({ projectType: bookingType })}`;
export const bookingFeatures = [
  "Staff calendars", "Appointment reminders", "Cancellations and rescheduling",
  "Deposits and payments", "Group classes", "Intake forms"
] as const;

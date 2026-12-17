export const layouts = {
  vista: "Panorama",
  poster: "Poster",
  cover: "Magazine",
  desktop: "Desktop",
  fan: "Photo fan",
  frame: "Architectural",
  studio: "Still life",
  stage: "Marquee",
  split: "Catalogue",
  counsel: "Classic",
  bento: "Bento",
  offset: "Offset"
};

export const photos = {
  alps: "Summit",
  burger: "Burger",
  portrait: "Portrait",
  art: "Pigment",
  fashion: "Streetwear",
  architecture: "Villa",
  clay: "Pottery",
  music: "Concert",
  chair: "Furniture",
  court: "Justice",
  man: "Designer",
  coffee: "Coffee",
  hike: "Lake",
  studio: "Model",
  style: "Fashion",
  interior: "Interiors",
  ridge: "Night sky",
  dunes: "Canyon"
};

export const typefaces = {
  modern: "DM Sans",
  serif: "Fraunces",
  heavy: "Archivo Black",
  narrow: "Bebas Neue",
  book: "Georgia",
  mono: "Monospace"
};

export const shapes = {
  pill: "Pill",
  square: "Square",
  soft: "Soft",
  leaf: "Leaf",
  bevel: "Cut",
  skew: "Slant"
};
export const masks = {
  full: "Full",
  rounded: "Round",
  arch: "Arch",
  oval: "Oval",
  angle: "Angle",
  ticket: "Ticket"
};
export const backgrounds = {
  plain: "Clean",
  aurora: "Aurora",
  grid: "Grid",
  glass: "Glass",
  particles: "Dots",
  rings: "Rings"
};
export const motions = {
  off: "Still",
  calm: "Calm",
  balanced: "Flow",
  expressive: "Bold"
};
export const buttons = {
  arrow: "Arrow",
  glow: "Glow",
  sweep: "Sweep",
  magnetic: "Magnetic"
};
export const goals = {
  book: "Book appointments",
  shop: "Sell products",
  leads: "Get enquiries",
  showcase: "Show my work",
  signup: "Get signups",
  tickets: "Sell tickets",
  visits: "Bring in visitors",
  quote: "Request quotes"
};

function palette(label: string, surface: string, ink: string, accent: string) {
  return { label, surface, ink, accent };
}

export const palettes = {
  summit: palette("Summit", "#091725", "#fffdf5", "#deff58"),
  honey: palette("Hot honey", "#100f10", "#fff6df", "#ffbf24"),
  ruby: palette("Oxblood", "#560d17", "#fff1db", "#ffb19a"),
  violet: palette("Ultraviolet", "#161430", "#faf8ff", "#b8a0ff"),
  cyan: palette("Electric", "#061a2b", "#ebfbff", "#44dbff"),
  ember: palette("Ember", "#271210", "#fff1dc", "#ff7547"),
  lime: palette("Acid", "#101613", "#ffffff", "#a0ff5e"),
  rye: palette("Tobacco", "#291710", "#fff0db", "#f6ad67"),
  deep: palette("Midnight", "#0d1826", "#fff8ec", "#edc270"),
  pine: palette("Evergreen", "#0a3026", "#fffeec", "#b5ef9d"),
  synth: palette("After dark", "#1b092c", "#fff0ff", "#fd64ce"),
  charcoal: palette("Graphite", "#161616", "#ffffff", "#dedede"),
  ivory: palette("Parchment", "#f4ede2", "#231d19", "#8d411d"),
  blush: palette("Petal", "#ffe4e3", "#5a1724", "#a81234"),
  ice: palette("Blue ice", "#d4f2ff", "#102339", "#0246cb"),
  mint: palette("Matcha", "#deead8", "#122f25", "#096042"),
  studio: palette("Gallery", "#f5f5f0", "#101010", "#292929"),
  lilac: palette("Wisteria", "#ebe2ff", "#281446", "#6636c8"),
  tomato: palette("Tomato", "#a72112", "#fff5cd", "#ffc252"),
  ocean: palette("Lagoon", "#005358", "#eaffff", "#5ff4dc"),
  royal: palette("Klein", "#2029bc", "#ffffff", "#feef8f"),
  pop: palette("Bubblegum", "#ff9ebe", "#330b2b", "#740542"),
  solar: palette("Marigold", "#ffcb36", "#221a0c", "#522812"),
  terracotta: palette("Clay", "#663522", "#fff5e5", "#f4cd93")
};

export const pages = {
  about: "About",
  services: "Services",
  menu: "Menu",
  shop: "Shop",
  booking: "Booking",
  gallery: "Gallery",
  work: "Projects",
  team: "Team",
  contact: "Contact",
  blog: "Journal",
  events: "Events",
  tickets: "Tickets",
  guides: "Guides",
  trips: "Trips",
  classes: "Classes",
  locations: "Locations",
  features: "Features",
  pricing: "Pricing",
  reviews: "Reviews",
  faq: "FAQ"
};
export const goalActions: Record<keyof typeof goals, string> = {
  book: "Book a time",
  shop: "Shop now",
  leads: "Get in touch",
  showcase: "View my work",
  signup: "Sign up",
  tickets: "Get tickets",
  visits: "Plan a visit",
  quote: "Request a quote"
};
export const copyFields = {
  brand: { label: "Brand name", max: 24 },
  headline: { label: "Headline", max: 44 },
  body: { label: "Short description", max: 100 },
  action: { label: "Button text", max: 22 },
  detail: { label: "Featured detail", max: 36 }
};

type Preset = Record<keyof typeof copyFields, string> & {
  pages: (keyof typeof pages)[];
  label: string;
  layout: keyof typeof layouts;
  photo: keyof typeof photos;
  palette: keyof typeof palettes;
  font: keyof typeof typefaces;
  shape: keyof typeof shapes;
  goal: keyof typeof goals;
};

// Keep the original six scene keys so previously shared Lab links still open.
export const presets = {
  travel: {
    label: "Travel",
    layout: "vista",
    photo: "alps",
    palette: "summit",
    font: "modern",
    shape: "pill",
    goal: "book",
    pages: ["trips", "guides", "blog"],
    brand: "Wayfare",
    headline: "Himalaya",
    body: "Small groups. High passes. Follow local guides along the ridges of the Annapurna range.",
    action: "Explore trips",
    detail: "Nepal  /  12 days"
  },
  food: {
    label: "Restaurant",
    layout: "poster",
    photo: "burger",
    palette: "honey",
    font: "heavy",
    shape: "pill",
    goal: "shop",
    pages: ["menu", "locations", "about"],
    brand: "STACKHOUSE",
    headline: "Double down.",
    body: "Two smashed patties, sharp cheddar and pickles from our own kitchen.",
    action: "Order pickup",
    detail: "Open daily until 11 pm"
  },
  fashion: {
    label: "Fashion",
    layout: "cover",
    photo: "portrait",
    palette: "ruby",
    font: "book",
    shape: "square",
    goal: "shop",
    pages: ["shop", "about", "blog"],
    brand: "Maison Vera",
    headline: "Vera Studio",
    body: "A study in silhouette. The new collection, cut and sewn in Montréal.",
    action: "Shop the edit",
    detail: "Collection N° 08"
  },
  technology: {
    label: "Software",
    layout: "desktop",
    photo: "art",
    palette: "violet",
    font: "modern",
    shape: "soft",
    goal: "signup",
    pages: ["features", "pricing", "faq"],
    brand: "Orbit OS",
    headline: "Your day, in sync.",
    body: "Calendar, tasks and team notes in one shared workspace.",
    action: "Try Orbit free",
    detail: "Available for Mac"
  },
  creative: {
    label: "Creative agency",
    layout: "fan",
    photo: "fashion",
    palette: "tomato",
    font: "heavy",
    shape: "pill",
    goal: "showcase",
    pages: ["work", "team", "contact"],
    brand: "Miro & Co.",
    headline: "MIRO",
    body: "An independent team of image makers working across fashion, culture and music.",
    action: "See our work",
    detail: "Art direction  /  Film"
  },
  local: {
    label: "Construction",
    layout: "frame",
    photo: "architecture",
    palette: "ember",
    font: "modern",
    shape: "square",
    goal: "quote",
    pages: ["services", "work", "reviews"],
    brand: "FORM + FIELD",
    headline: "Built around the way you live.",
    body: "Custom homes and renovations across the Greater Toronto Area.",
    action: "Get an estimate",
    detail: "Oakville  /  Lake House"
  },
  editorial: {
    label: "Ceramics",
    layout: "studio",
    photo: "clay",
    palette: "terracotta",
    font: "serif",
    shape: "leaf",
    goal: "book",
    pages: ["classes", "gallery", "about"],
    brand: "Soft Earth",
    headline: "Clay School",
    body: "Throw your first pot at a sunlit wheel in our neighbourhood studio.",
    action: "Browse classes",
    detail: "Saturday  /  Wheel basics"
  },
  launch: {
    label: "Live events",
    layout: "stage",
    photo: "music",
    palette: "synth",
    font: "narrow",
    shape: "skew",
    goal: "tickets",
    pages: ["events", "tickets", "faq"],
    brand: "Phase Audio",
    headline: "NIGHTSHIFT",
    body: "From the first live set to sunrise. Fifteen artists on three waterfront stages.",
    action: "Get tickets",
    detail: "Toronto  /  July 18"
  },
  luxury: {
    label: "Interiors",
    layout: "split",
    photo: "chair",
    palette: "ivory",
    font: "serif",
    shape: "soft",
    goal: "shop",
    pages: ["shop", "gallery", "contact"],
    brand: "Forma Living",
    headline: "The lounge collection",
    body: "Made to order in solid ash, linen and wool. Explore the pieces and choose your finish.",
    action: "View collection",
    detail: "The Alba chair  /  01"
  },
  legal: {
    label: "Law firm",
    layout: "counsel",
    photo: "court",
    palette: "deep",
    font: "book",
    shape: "soft",
    goal: "leads",
    pages: ["services", "team", "contact"],
    brand: "Bennett Law",
    headline: "Counsel for growing businesses.",
    body: "From your first partnership agreement to the day you sell, speak directly with a Toronto lawyer.",
    action: "Book a consultation",
    detail: "Business  /  Real estate"
  },
  portfolio: {
    label: "Portfolio",
    layout: "bento",
    photo: "man",
    palette: "charcoal",
    font: "mono",
    shape: "soft",
    goal: "showcase",
    pages: ["work", "about", "contact"],
    brand: "Alex Grey",
    headline: "Product designer & developer.",
    body: "I build digital products for independent studios and small teams.",
    action: "View projects",
    detail: "Available for freelance"
  },
  cafe: {
    label: "Coffee shop",
    layout: "offset",
    photo: "coffee",
    palette: "mint",
    font: "narrow",
    shape: "bevel",
    goal: "visits",
    pages: ["menu", "locations", "shop"],
    brand: "DAYBREAK",
    headline: "Morning ritual",
    body: "Single-origin espresso and fresh pastries. Find us on the corner of King and Bathurst.",
    action: "Get directions",
    detail: "West End  /  7 am – 5 pm"
  }
} satisfies Record<string, Preset>;

export const textSize = { min: 50, max: 175, step: 5 } as const;

export const layers = {
  brand: "Brand",
  pages: "Navigation",
  headline: "Headline",
  body: "Description",
  action: "Button",
  detail: "Featured detail"
};

export const paintNames = {
  brand: "Brand text",
  brandFill: "Brand background",
  pages: "Navigation links",
  pagesFill: "Navigation background",
  headline: "Headline",
  headlineEnd: "Headline gradient end",
  body: "Description",
  action: "Button text",
  actionFill: "Button background",
  actionEnd: "Button gradient end",
  detail: "Featured detail",
  tint: "Photo tint"
};
export const paintNumbers = {
  brandOpacity: ["Brand opacity", 100],
  pagesOpacity: ["Navigation opacity", 100],
  headlineAngle: ["Headline angle", 360],
  actionAngle: ["Button angle", 360],
  tintOpacity: ["Photo tint strength", 100]
} as const;

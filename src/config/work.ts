export type FeaturedProject = {
  slug: string;
  title: string;
  category: string;
  description: string;
  result: string;
  accent: "violet" | "cyan" | "blue";

  previewVideo?: string;
  mobilePreviewVideo?: string;
  previewImage?: string;
  previewAlt?: string;

  liveUrl?: string;

  proof?: {
    problem: string;
    built: string;
    result: string;
    features: readonly string[];
  };
};

export const featuredProjects: FeaturedProject[] = [
  {
    slug: "network-engineering-portfolio",
    title: "Network Engineering Portfolio",
    category: "Network engineering · Personal portfolio",
    description:
      "Mohammadreza Heidarpoor’s portfolio takes visitors inside a multi-site network lab and follows a repair request through a Microsoft 365 workflow.",
    result:
      "Visitors can explore a network rack, follow a failover test and verify Cisco credentials.",
    accent: "blue",
    previewImage: "/images/work/selected-work/network-engineering-portfolio.jpg",
    previewAlt: "Mohammadreza Heidarpoor’s green and black portfolio with a microchip navigation dock",
    liveUrl: "https://portfolio-demo1-psi.vercel.app/"
  },
  {
    slug: "desa-foam-insulation",
    title: "DESA Foam Insulation",
    category: "Business website · Lead generation",
    description:
      "A Toronto insulation contractor’s website lets property owners compare services, browse completed jobs and request an assessment.",
    result:
      "Property owners can send DESA their project details and site photos for review.",
    accent: "violet",
    previewImage: "/images/work/selected-work/desa-foam-insulation.jpg",
    previewAlt: "DESA Foam Insulation homepage screenshot",

    liveUrl: "https://desafoaminsulation.com/",

    proof: {
      problem:
        "The business needed a modern website that explained services clearly and made it easier for local visitors to request work.",
      built:
        "A responsive Next.js website with service structure, conversion-focused copy, project visuals, SEO foundations, and a clear inquiry path.",
      result:
        "A stronger online presence designed to build trust and turn qualified local traffic into estimate requests.",
      features: [
        "Service-business positioning",
        "Conversion-focused page flow",
        "Desktop, tablet, and phone layouts",
        "SEO-ready service architecture"
      ]
    }
  },
  {
    slug: "landing-page-gallery",
    title: "Landing Page Gallery",
    category: "Landing pages · Design showroom",
    description:
      "A browsable showroom of landing page concepts for different industries, styles, and business goals so clients can pick a direction faster.",
    result:
      "A stronger sales asset for landing page jobs, with live demo concepts, clear categories, and project-ready starting points.",
    accent: "violet",
    previewImage: "/images/work/selected-work/landing-page-gallery.jpg",
    previewAlt: "GridSpell landing page gallery preview",

    liveUrl: "https://gridspellstudio.com/landing-pages",

    proof: {
      problem:
        "Landing page clients need examples before they can confidently choose a direction, especially when they do not already know what style fits their business.",
      built:
        "A visual showroom with 12 landing page concepts, real screenshots, live demo routes, category filters, and project CTAs tied to each design direction.",
      result:
        "Prospects can browse styles like a showroom, choose a starting point, and contact GridSpell with a much clearer project direction.",
      features: [
        "12 live landing page concepts",
        "Real production screenshots",
        "Industry and style filters",
        "Design-specific project CTAs"
      ]
    }
  },
  {
    slug: "gridspell-studio",
    title: "GridSpell Studio",
    category: "Studio website · Business system",
    description:
      "The GridSpell website presents the studio offer with pricing, project intake, admin lead management, and client portal foundations.",
    result:
      "A premium web design brand supported by practical systems for pricing, inquiries, projects, and client operations.",
    accent: "cyan",
    previewImage: "/images/work/selected-work/gridspell-studio-v4.jpg",
    previewAlt: "GridSpell Studio homepage screenshot with Websites, Portals, Automation, and Digital Systems tabs",

    liveUrl: "https://gridspellstudio.com/",

    proof: {
      problem:
        "The studio needed more than a portfolio. It needed to explain the offer, qualify inquiries, show pricing, and support project operations.",
      built:
        "A premium Next.js marketing site with pricing logic, package-aware project intake, email notifications, admin lead dashboard, client portal structure, and small-phone fallbacks.",
      result:
        "A site that proves GridSpell can design the experience and build the operational system behind it.",
      features: [
        "Package-aware project brief",
        "Admin lead dashboard",
        "Client portal structure",
        "Responsive fallback layouts"
      ]
    }
  }
];

import { ContractorFieldBookExperience } from "@/components/landing-pages/ContractorFieldBookExperience";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = {
  ...createPageMetadata({
    title: "TrueNorth Renovations | Contractor website demo",
    description: "Explore a Toronto contractor website with an interactive renovation reveal, sample projects, service area check and planning estimate.",
    path: "/demo/contractor-pro",
    image: "/landing-page-screenshots/contractor-pro.jpg",
    imageAlt: "TrueNorth contractor website demo"
  }),
  // Let this demo’s icon.svg take precedence over the site-wide icon list.
  icons: null
};

export default function ContractorProDemoPage() {
  return <ContractorFieldBookExperience />;
}

import { packages, startProjectHref, type PricingPackageId } from "@/config/packages";
import { dashboardProjectType } from "@/config/dashboards";

export const contractorOptions = [
  "Quote request form",
  "Project gallery",
  "Service area checker",
  "Job site photo uploads",
  "Estimate calculator",
  "Quote follow-up automation"
] as const;

export const contractorPlans = {
  starter: {
    title: "Quote landing page",
    description:
      "One trade, one service area and a short enquiry form. A starting point for a single campaign.",
    features: [0]
  },
  launch: {
    title: "Contractor website",
    description:
      "Give each trade room to explain its work. Include project photos, service areas and an estimate request.",
    features: [0, 1]
  },
  growth: {
    title: "Estimate workflow",
    description:
      "Collect measurements and job photos, check coverage and route enquiries. Custom pricing rules depend on scope.",
    features: [0, 1, 2, 3, 4, 5]
  },
  custom: {
    title: "Crew dashboard",
    description:
      "Turn approved jobs into assignments. Give dispatchers a shared view of crews, arrival times and delays.",
    features: []
  }
} as const;

export function contractorBrief(id: PricingPackageId) {
  const pkg = packages.find((item) => item.id === id)!;
  const params = new URLSearchParams({
    source: "construction",
    projectType:
      id === "starter"
        ? "Landing page"
        : id === "custom"
          ? dashboardProjectType
          : "Business website",
    design: "TrueNorth Contractor Pro"
  });
  if (id === "custom") {
    params.delete("design");
    params.set("dashboard", "field-service");
  }
  return `${startProjectHref(pkg)}&${params}`;
}

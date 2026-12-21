import { packages, startProjectHref, type PricingPackageId } from "@/config/packages";

export const contractorOptions = [
  "Quote request form",
  "Project gallery",
  "Service area checker",
  "Job site photo uploads",
  "Estimate calculator",
  "Quote follow-up automation"
] as const;

export const contractorDefaults: Record<PricingPackageId, readonly number[]> = {
  starter: [0],
  launch: [0, 1],
  growth: [0, 1, 2, 3, 4, 5],
  custom: []
};

export function contractorBrief(id: "starter" | "growth") {
  const pkg = packages.find((item) => item.id === id)!;
  const params = new URLSearchParams({
    source: "construction",
    projectType: id === "starter" ? "Landing page" : "Business website",
    design: "TrueNorth Contractor Pro"
  });
  return `${startProjectHref(pkg)}&${params}`;
}

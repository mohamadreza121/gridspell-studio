import { monthlyServices, monthlyType } from "@/config/packages";
import { dashboards } from "@/config/dashboards";
import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default("");

const optionalNumber = z.preprocess(
  (value) => {
    if (value === "" || value === null || typeof value === "undefined") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  },
  z.number().nonnegative().max(9_999_999_999.99).optional()
);

export const leadSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.email("Enter a valid email address.").max(180),
  company: z.string().trim().max(140).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  currentWebsite: optionalText(220),
  projectType: z.string().trim().min(2, "Select a project type.").max(100),
  dashboardSlug: z.enum(dashboards.map((entry) => entry.slug)).optional(),
  selectedPackage: optionalText(80),
  budget: z.string().trim().min(2, "Select an investment range.").max(120),
  timeline: z.string().trim().max(100).optional().default(""),
  monthlyServices: z.array(z.enum(monthlyServices.map(item => item.id))).max(monthlyServices.length).default([]),
  servicesNeeded: z.array(z.string().trim().max(80)).max(20).optional().default([]),
  estimateLow: optionalNumber,
  estimateHigh: optionalNumber,
  pricingTimeline: optionalText(100),
  addOns: optionalText(500),
  message: z
    .string()
    .trim()
    .min(
      20,
      "Describe the business problem and desired result in at least 20 characters."
    )
    .max(4000)
}).refine(lead => lead.projectType !== monthlyType || lead.monthlyServices.length > 0, {
  path: ["monthlyServices"],
  message: "Choose at least one monthly service."
});

export const leadSubmissionSchema = leadSchema.safeExtend({
  lab: z.string().max(1900).optional(),
  workspace: z.object({
    organizationId: z.uuid(),
    requestKey: z.uuid()
  }).optional(),
  formStartedAt: z.coerce.number().int().positive(),
  turnstileToken: z.string().trim().max(4096).optional().default("")
});

export type LeadInput = z.input<typeof leadSchema>;
export type LeadField = keyof z.infer<typeof leadSchema>;

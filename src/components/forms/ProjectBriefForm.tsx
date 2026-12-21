"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Globe2,
  Layers3,
  Mail,
  MessageSquareText,
  Phone,
  UserRound,
  WandSparkles
} from "lucide-react";

import { ExperienceSelectionSummary } from "@/components/forms/ExperienceSelectionSummary";
import { directionParams, readDirection } from "@/lib/experience-lab";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { ActionButton } from "@/components/ui/ActionControl";
import { bookingBudget, bookingFeatures, bookingType, monthlySelection, monthlyServices, monthlyType, type MonthlyId, carePrices, packagePrices, packages, type PricingPackageId } from "@/config/packages";
import { trackAnalyticsEvent } from "@/lib/analytics-client";
import { contractorOptions, contractorPlans } from "@/config/construction";
import { dashboards, dashboardFeatures, dashboardLabel, dashboardProjectType } from "@/config/dashboards";
import { leadSchema, type LeadField } from "@/validations/lead";

const projectOptions = [
  "Business website",
  "Website redesign",
  "Landing page",
  dashboardProjectType,
  "Full-stack web application",
  "Google Ads landing page",
  bookingType,
  monthlyType,
  "Website care",
  "Not sure yet"
] as const;

const packageBudgets = {
  starter: `Starter / landing page — CAD ${packagePrices.starter.range}`,
  launch: `Launch website — CAD ${packagePrices.launch.range}`,
  growth: `Growth website — CAD ${packagePrices.growth.range}`,
  custom: `Custom portal / system — CAD ${packagePrices.custom.range}`
} satisfies Record<PricingPackageId, string>;

const careBudget = `Website care — from ${carePrices.essential}`;
const budgetOptions = [
  ...Object.values(packageBudgets),
  careBudget,
  "Not sure yet"
] as const;

const serviceOptions = [
  "Custom design",
  "Next.js development",
  "Website redesign",
  "Landing page",
  "CMS or editable content",
  "Booking or CRM integration",
  "Google reviews integration",
  "Analytics and conversion tracking",
  dashboardProjectType
] as const;

const packageAliases: Record<string, string> = {
  "landing-page": "starter",
  landing: "starter",
  starter: "starter",
  launch: "launch",
  growth: "growth",
  custom: "custom",
  portal: "custom",
  application: "custom"
};

type FieldErrors = Partial<Record<LeadField, string>>;

function FieldIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-white/26">
      {children}
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <span id={id} className="text-xs leading-5 text-[#ff9aa3]" role="alert">
      {message}
    </span>
  );
}

function normalizePackageId(packageId: string) {
  return packageAliases[packageId.trim().toLowerCase()] ?? packageId;
}

function humanizeContext(value: string) {
  return value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function inferProjectType(explicitType: string, source: string, designReference: string) {
  if (projectOptions.includes(explicitType as (typeof projectOptions)[number])) {
    return explicitType;
  }

  const context = `${source} ${designReference}`.toLowerCase();

  if (source === "care-plans") return "Website care";
  if (/event|landing|campaign|launch page/.test(context)) return "Landing page";
  if (/redesign/.test(context)) return "Website redesign";
  if (/portal|dashboard/.test(context)) return dashboardProjectType;
  if (/application|app|full-stack/.test(context)) return "Full-stack web application";
  if (/google ads|paid search/.test(context)) return "Google Ads landing page";

  return "";
}

function budgetFromPackage(packageId: string | null) {
  const selected = packages.find((item) => item.id === packageId);
  return selected ? packageBudgets[selected.id] : "";
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0
  }).format(value);
}

function getEstimateLabel(low: string | null, high: string | null) {
  const lowNumber = Number(low);
  const highNumber = Number(high);

  if (!Number.isFinite(lowNumber) || !Number.isFinite(highNumber)) return null;
  if (lowNumber <= 0 || highNumber <= 0) return null;

  return `${formatCurrency(lowNumber)}–${formatCurrency(highNumber)}`;
}

type WorkspaceBrief = {
  name: string;
  email: string;
  organizations: { id: string; name: string }[];
};

export function ProjectBriefForm({ workspace }: { workspace?: WorkspaceBrief }) {
  const router = useRouter();
  const requestKey = useRef<string | null>(null);
  const searchParams = useSearchParams();
  const rawPackageId = searchParams.get("package") ?? "";
  const selectedPackageId = normalizePackageId(rawPackageId);
  const selectedPackage = packages.find((item) => item.id === selectedPackageId);
  const estimateLow = searchParams.get("estimateLow") ?? "";
  const estimateHigh = searchParams.get("estimateHigh") ?? "";
  const pricingTimeline = searchParams.get("timeline") || selectedPackage?.timeline || "";
  const originalAddOns = searchParams.get("addOns") ?? "";
  const projectSource = searchParams.get("source")?.trim() ?? "";
  const importedDesign = searchParams.get("design")?.trim() ?? "";
  const importedDashboard = dashboards.find(item => item.slug === searchParams.get("dashboard"))
    ?? dashboards.find(item => dashboardLabel(item) === importedDesign);
  const requestedProjectType = searchParams.get("projectType")?.trim() ?? "";
  const initialProjectType = inferProjectType(
    requestedProjectType,
    projectSource,
    importedDashboard ? "dashboard" : importedDesign
  );
  const [projectType, setProjectType] = useState(initialProjectType);
  const [monthlyIds, setMonthlyIds] = useState<MonthlyId[]>(() =>
    monthlySelection((searchParams.get("monthly") ?? "").split(",")).items.map(item => item.id)
  );
  const plan = monthlySelection(monthlyIds);
  const monthlyOnly = projectType === monthlyType;
  const booking = projectType === bookingType;
  const standalone = monthlyOnly || booking;
  const [dashboardSlug, setDashboardSlug] = useState<string>(importedDashboard?.slug ?? "");
  const dashboard = projectType === dashboardProjectType
    ? dashboards.find(item => item.slug === dashboardSlug)
    : undefined;
  const designReference = dashboard ? dashboardLabel(dashboard) : importedDashboard ? "" : importedDesign;
  const estimateLabel = getEstimateLabel(estimateLow, estimateHigh);
  const defaultBudget = budgetFromPackage(selectedPackageId) || (initialProjectType === "Website care" ? careBudget : "");
  const [packageChoice, setPackageChoice] = useState(selectedPackage?.id ?? "");
  const [budgetChoice, setBudgetChoice] = useState(defaultBudget);
  const sourceLabel = projectSource ? humanizeContext(projectSource) : "";
  const importedContext = [
    standalone ? "" : originalAddOns,
    sourceLabel ? `Project source: ${sourceLabel}` : "",
    designReference ? `Design reference: ${designReference}` : ""
  ]
    .filter(Boolean)
    .join(" | ");
  const hasImportedContext = Boolean(projectSource || designReference);

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formStartedAt] = useState(() => Date.now());

  function clearFieldError(field: LeadField) {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setMessage("");
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);

    function readField(name: string) {
      return String(formData.get(name) ?? "");
    }

    function readFields(name: string) {
      return formData
        .getAll(name)
        .map((value) => String(value).trim())
        .filter(Boolean);
    }

    const direction = readDirection(searchParams);
    const data = {
      lab: direction ? directionParams(direction).toString() : undefined,
      name: workspace?.name || readField("name"),
      email: workspace?.email || readField("email"),
      company: readField("company"),
      phone: readField("phone"),
      currentWebsite: readField("currentWebsite"),
      projectType: readField("projectType"),
      dashboardSlug: dashboard?.slug,
      selectedPackage: readField("selectedPackage"),
      budget: readField("budget"),
      timeline: readField("timeline"),
      monthlyServices: monthlyIds,
      servicesNeeded: readFields("servicesNeeded"),
      estimateLow: readField("estimateLow"),
      estimateHigh: readField("estimateHigh"),
      pricingTimeline: readField("pricingTimeline"),
      addOns: readField("addOns"),
      message: readField("message"),
      formStartedAt: readField("formStartedAt"),
      turnstileToken: readField("turnstileToken")
    };

    const turnstileRequired = !workspace && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

    if (turnstileRequired && !data.turnstileToken) {
      setStatus("error");
      setMessage(
        "The security check could not load in this browser. Please refresh, use a newer browser, or email hello@gridspellstudio.com."
      );
      return;
    }

    const validation = leadSchema.safeParse(data);

    if (!validation.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[0] as LeadField | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }

      setFieldErrors(nextErrors);
      setStatus("error");
      setMessage("Review the highlighted fields and submit the form again.");

      requestAnimationFrame(() => {
        const firstInvalid = form.querySelector<HTMLElement>("[aria-invalid='true']");
        firstInvalid?.focus();
      });
      return;
    }

    try {
      const workspaceSubmission = workspace
        ? {
            organizationId: readField("organizationId"),
            requestKey: (requestKey.current ??= window.crypto.randomUUID())
          }
        : undefined;

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, workspace: workspaceSubmission })
      });
      const payload = (await response.json()) as { error?: string; requestId?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Your project brief could not be submitted.");
      }

      if (workspace && payload.requestId) {
        router.replace(`/portal/requests/${payload.requestId}?submitted=1`);
        return;
      }
      form.reset();
      window.turnstile?.reset();
      trackAnalyticsEvent("generate_lead", {
        form_name: "project_brief",
        project_type: validation.data.projectType,
        budget_range: validation.data.budget,
        selected_package: validation.data.selectedPackage || "not_selected"
      });
      setStatus("success");
    } catch (error) {
      window.turnstile?.reset();
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  if (status === "success") {
    return (
      <div className="project-brief-success" role="status" aria-live="polite">
        <div className="grid h-14 w-14 place-items-center border border-[#35d07f]/30 bg-[#35d07f]/8">
          <CheckCircle2 className="h-7 w-7 text-[#35d07f]" />
        </div>
        <p className="mt-8 text-xs uppercase tracking-[0.34em] text-[#7ce3aa]">
          Project brief received
        </p>
        <h2 className="mt-5 max-w-xl font-display text-4xl font-semibold tracking-[-0.055em]">
          Your project is ready for review.
        </h2>
        <p className="mt-5 max-w-xl leading-8 text-white/46">
          Create an account with the same email in this browser to track your brief and reply to GridSpell from your workspace.
        </p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          <Link href="/sign-up?next=%2Fportal%2Frequests" className="text-[#c3baff] hover:underline">Create an account</Link>
          <Link href="/login?next=%2Fportal%2Frequests" className="text-[#c3baff] hover:underline">Sign in</Link>
        </div>
      </div>
    );
  }

  function serviceChoices(options: readonly string[], defaults: readonly number[] = []) {
    return (
      <div className="project-services-grid">
        {options.map((option, index) => (
          <label key={option} className="project-service-option">
            <input type="checkbox" name="servicesNeeded" value={option} defaultChecked={defaults.includes(index)} className="peer sr-only" onChange={() => clearFieldError("servicesNeeded")} />
            <span className="project-checkmark"><Check className="h-3.5 w-3.5" /></span>
            <span className="relative z-10">{option}</span>
          </label>
        ))}
      </div>
    );
  }

  const commonInputProps = (field: LeadField) => ({
    "aria-invalid": Boolean(fieldErrors[field]),
    "aria-describedby": fieldErrors[field] ? `${field}-error` : undefined,
    onChange: () => clearFieldError(field)
  });

  return (
    <form onSubmit={submit} noValidate className={`project-brief-form${workspace ? " workspace-project-brief" : ""}`}>
      {workspace && <ExperienceSelectionSummary />}
      <input type="hidden" name="formStartedAt" value={formStartedAt} />
      <input type="hidden" name="estimateLow" value={!standalone && packageChoice === selectedPackageId ? estimateLow : ""} />
      <input type="hidden" name="estimateHigh" value={!standalone && packageChoice === selectedPackageId ? estimateHigh : ""} />
      <input type="hidden" name="pricingTimeline" value={!standalone && packageChoice === selectedPackageId ? pricingTimeline : ""} />
      <input type="hidden" name="addOns" value={importedContext} />

      {(!workspace || hasImportedContext || selectedPackage) ? (
      <header className="project-brief-header">
        {!workspace ? <div>
          <p className="text-xs uppercase tracking-[0.34em] text-[#8be9ff]">Project brief</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">
            Map the useful details.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/42">
            Each section captures one decision layer. Package, pricing, and demo context stay connected to the submission.
          </p>
        </div> : null}
        {!workspace ? <span className="inline-flex w-fit items-center gap-2 border-l border-[#8be9ff]/30 px-3 py-2 text-xs text-white/38">
          <WandSparkles className="h-3.5 w-3.5 text-[#8be9ff]" />
          About 4 minutes
        </span> : null}

        {hasImportedContext ? (
          <div className="project-origin-context">
            <span className="project-origin-index">IN</span>
            <div>
              <p className="text-[0.52rem] font-black uppercase tracking-[0.18em] text-white/28">
                {dashboard ? "Selected dashboard" : "Imported project direction"}
              </p>
              <p className="mt-2 text-sm font-semibold text-white/72">
                {designReference || sourceLabel}
              </p>
              <p className="mt-1 text-xs leading-5 text-white/34">
                This reference will be included with the inquiry automatically.
              </p>
            </div>
            {sourceLabel ? <span className="project-origin-source">{sourceLabel}</span> : null}
          </div>
        ) : null}

        {selectedPackage && !standalone ? (
          <div className="project-origin-context">
            <span className="project-origin-index">PK</span>
            <div>
              <p className="text-[0.52rem] font-black uppercase tracking-[0.18em] text-white/28">
                Attached package
              </p>
              <p className="mt-2 text-sm font-semibold text-white/72">{selectedPackage.name}</p>
              <p className="mt-1 text-xs leading-5 text-white/34">
                {estimateLabel ?? selectedPackage.price} · {pricingTimeline}
              </p>
            </div>
            <span className="project-origin-source">Package context</span>
          </div>
        ) : null}
      </header>
      ) : null}

      <div className="project-brief-body">
        {workspace ? (
          <fieldset className="project-brief-step">
            <legend>Workspace</legend>
            <div className="project-fields-grid">
              <label className="project-field-label">
                Submit to
                <select name="organizationId" className="form-field">
                  {workspace.organizations.map((organization) => <option key={organization.id} value={organization.id}>{organization.name}</option>)}
                </select>
              </label>
              <label className="project-field-label">
                Current website (optional)
                <input name="currentWebsite" maxLength={220} inputMode="url" className="form-field" placeholder="https://yourwebsite.com" {...commonInputProps("currentWebsite")} />
                <FieldError id="currentWebsite-error" message={fieldErrors.currentWebsite} />
              </label>
            </div>
          </fieldset>
        ) : (
        <fieldset className="project-brief-step">
          <legend>Contact</legend>
          <div className="project-fields-grid">
            <label className="project-field-label">
              Your name
              <span className="relative block">
                <FieldIcon><UserRound className="h-4 w-4" /></FieldIcon>
                <input name="name" required maxLength={100} autoComplete="name" className="form-field form-field-with-icon" placeholder="Full name" {...commonInputProps("name")} />
              </span>
              <FieldError id="name-error" message={fieldErrors.name} />
            </label>

            <label className="project-field-label">
              Email
              <span className="relative block">
                <FieldIcon><Mail className="h-4 w-4" /></FieldIcon>
                <input name="email" type="email" required maxLength={180} autoComplete="email" className="form-field form-field-with-icon" placeholder="you@company.com" {...commonInputProps("email")} />
              </span>
              <FieldError id="email-error" message={fieldErrors.email} />
            </label>

            <label className="project-field-label">
              Business name
              <span className="relative block">
                <FieldIcon><Building2 className="h-4 w-4" /></FieldIcon>
                <input name="company" maxLength={140} autoComplete="organization" className="form-field form-field-with-icon" placeholder="Company or brand name" {...commonInputProps("company")} />
              </span>
              <FieldError id="company-error" message={fieldErrors.company} />
            </label>

            <label className="project-field-label">
              Phone
              <span className="relative block">
                <FieldIcon><Phone className="h-4 w-4" /></FieldIcon>
                <input name="phone" maxLength={40} autoComplete="tel" className="form-field form-field-with-icon" placeholder="Optional" {...commonInputProps("phone")} />
              </span>
              <FieldError id="phone-error" message={fieldErrors.phone} />
            </label>

            <label className="project-field-label project-field-span-two">
              Current website
              <span className="relative block">
                <FieldIcon><Globe2 className="h-4 w-4" /></FieldIcon>
                <input name="currentWebsite" maxLength={220} inputMode="url" autoComplete="url" className="form-field form-field-with-icon" placeholder="https://yourwebsite.com or leave blank" {...commonInputProps("currentWebsite")} />
              </span>
              <FieldError id="currentWebsite-error" message={fieldErrors.currentWebsite} />
            </label>
          </div>
        </fieldset>
        )}

        <fieldset className="project-brief-step">
          <legend>Scope and pricing</legend>
          <div className="project-fields-grid">
            <label className="project-field-label">
              What are you building?
              <span className="relative block">
                <FieldIcon><WandSparkles className="h-4 w-4" /></FieldIcon>
                <select name="projectType" required value={projectType} className="form-field form-field-with-icon" {...commonInputProps("projectType")}
                  onChange={(event) => {
                    setProjectType(event.target.value);
                    clearFieldError("budget");
                    clearFieldError("monthlyServices");
                    clearFieldError("projectType");
                  }}>
                  <option value="" disabled>Select project type</option>
                  {projectOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </span>
              <FieldError id="projectType-error" message={fieldErrors.projectType} />
            </label>

            {standalone ? (
              <label className="project-field-label">
                {booking ? "One-time setup" : "Monthly estimate"}
                <input name="budget" readOnly className="form-field" value={booking ? bookingBudget : plan.price} />
              </label>
            ) : (
              <>
                <label className="project-field-label">
                  Selected package
                  <span className="relative block">
                    <FieldIcon><Layers3 className="h-4 w-4" /></FieldIcon>
                    <select name="selectedPackage" value={packageChoice} className="form-field form-field-with-icon" {...commonInputProps("selectedPackage")} onChange={(event) => {
                      const nextPackage = event.target.value;
                      setPackageChoice(nextPackage);
                      if (!budgetChoice || budgetChoice === careBudget || budgetChoice === budgetFromPackage(packageChoice)) setBudgetChoice(budgetFromPackage(nextPackage));
                      clearFieldError("selectedPackage");
                      clearFieldError("budget");
                    }}>
                      <option value="">Not selected yet</option>
                      {packages.map((item) => <option key={item.id} value={item.id}>{item.name} — {item.price}</option>)}
                    </select>
                  </span>
                  <FieldError id="selectedPackage-error" message={fieldErrors.selectedPackage} />
                </label>

                <label className="project-field-label">
                  Estimated investment
                  <span className="relative block">
                    <FieldIcon><CircleDollarSign className="h-4 w-4" /></FieldIcon>
                    <select name="budget" required value={budgetChoice} className="form-field form-field-with-icon" {...commonInputProps("budget")} onChange={(event) => {
                      setBudgetChoice(event.target.value);
                      clearFieldError("budget");
                    }}>
                      <option value="" disabled>Select budget range</option>
                      {budgetOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </span>
                  <FieldError id="budget-error" message={fieldErrors.budget} />
                </label>
              </>
            )}

            <label className="project-field-label">
              Preferred timeline
              <span className="relative block">
                <FieldIcon><Clock3 className="h-4 w-4" /></FieldIcon>
                <input name="timeline" maxLength={100} key={String(standalone)} defaultValue={standalone ? "" : pricingTimeline} className="form-field form-field-with-icon" placeholder="Example: launch within 8–10 weeks" {...commonInputProps("timeline")} />
              </span>
              <FieldError id="timeline-error" message={fieldErrors.timeline} />
            </label>
          </div>
        </fieldset>

        {projectType === dashboardProjectType && (
          <fieldset className="project-brief-step">
            <legend>Dashboard preferences</legend>
            <label className="project-field-label mt-5">
              Dashboard example
              <select className="form-field" name="dashboardSlug" value={dashboardSlug}
                {...commonInputProps("dashboardSlug")}
                onChange={(event) => {
                  setDashboardSlug(event.target.value);
                  clearFieldError("dashboardSlug");
                }}>
                <option value="">Custom portal or dashboard</option>
                {dashboards.map(item => <option value={item.slug} key={item.slug}>{dashboardLabel(item)}</option>)}
              </select>
              <FieldError id="dashboardSlug-error" message={fieldErrors.dashboardSlug} />
            </label>
            {dashboard && (
              <div key={dashboard.slug}>
                <p className="mt-4 text-sm leading-6 text-[#c7cadd]">
                  Which features would you like from {dashboard.name}? Select any that apply.
                </p>
                {serviceChoices(dashboardFeatures[dashboard.slug], projectSource === "construction" && dashboard.slug === "field-service" ? [0, 1] : [])}
              </div>
            )}
          </fieldset>
        )}

        {projectSource === "construction" && !standalone && projectType !== dashboardProjectType && (
          <fieldset key={packageChoice} className="project-brief-step">
            <legend>Contractor website features</legend>
            <p className="mt-4 text-sm leading-7 text-white/70">Edit this list to fit your trade. We’ll confirm any additional costs before you commit.</p>
            {serviceChoices(contractorOptions, contractorPlans[packageChoice as PricingPackageId]?.features)}
          </fieldset>
        )}

        {!monthlyOnly && (
          <fieldset className="project-brief-step" key={booking ? "booking" : "services"}>
            <legend>{booking ? "Booking features" : "Services needed"} <span className="text-sm font-normal text-[#a5abc0]">(optional)</span></legend>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65">
              {booking ? "Basic setup includes one calendar and a booking page. Pick any additional features for a custom quote. Provider fees are separate."
                : "Select everything that might be useful. We’ll confirm the scope before writing a proposal."}
            </p>
            {serviceChoices(booking ? bookingFeatures : serviceOptions)}
            <FieldError id="servicesNeeded-error" message={fieldErrors.servicesNeeded} />
          </fieldset>
        )}

        <fieldset className="project-brief-step">
          <legend>Monthly services {!monthlyOnly && <span className="text-sm font-normal text-[#a5abc0]">(optional)</span>}</legend>
          <p className="mt-4 text-sm leading-7 text-white/65">
            {monthlyOnly ? "Choose at least one service." : "These are separate from your project estimate."} Prices in CAD. Ad spend and software fees are extra.
          </p>
          <div className="project-services-grid">
            {monthlyServices.map(({id, name, rate}) => (
              <label key={id} className="project-service-option">
                <input type="checkbox" name="monthlyServices" value={id} className="peer sr-only"
                  aria-invalid={Boolean(fieldErrors.monthlyServices)} aria-describedby={fieldErrors.monthlyServices ? "monthlyServices-error" : undefined}
                  checked={monthlyIds.includes(id)} onChange={event => {
                    const checked = event.target.checked;
                    setMonthlyIds(ids => checked ? [...ids, id] : ids.filter(value => value !== id));
                    clearFieldError("monthlyServices");
                  }} />
                <span className="project-checkmark"><Check className="h-3.5 w-3.5" /></span>
                <span className="relative z-10">{name} · ${rate}/mo</span>
              </label>
            ))}
          </div>
          <p role="status" className="mt-5 font-semibold text-[#98e7ff]">{plan.total > 0 && `Monthly total · ${plan.price}`}</p>
          <FieldError id="monthlyServices-error" message={fieldErrors.monthlyServices} />
        </fieldset>

        <fieldset className="project-brief-step">
          <legend>Project goals</legend>
          <label className="project-field-label mt-6">
            Business problem and goal
            <span className="relative block">
              <MessageSquareText className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-white/26" />
              <textarea name="message" required minLength={20} maxLength={4000} rows={8} className="form-field min-h-48 resize-y" placeholder="What is not working now? What should the new website or platform accomplish? Mention important features, integrations, deadlines, competitors, or examples you like." {...commonInputProps("message")} />
            </span>
            <FieldError id="message-error" message={fieldErrors.message} />
          </label>
        </fieldset>

        {!workspace ? (
          <div className="border-b border-white/[0.08] py-8"><TurnstileWidget /></div>
        ) : null}

        {status === "error" ? (
          <p className="border-l-2 border-[#ff5f6d] bg-[#ff5f6d]/8 px-4 py-3 text-sm leading-6 text-[#ff9aa3]" role="alert" aria-live="assertive">
            {message}
          </p>
        ) : null}

        <div className="project-submit-zone">
          <p className="max-w-md text-xs leading-6 text-white/28">
            {workspace ? "We’ll review the brief and follow up in your request thread." : "GridSpell will review your scope, budget, and timing before preparing a proposal."}
          </p>
          <ActionButton type="submit" disabled={status === "submitting"}>
            {status === "submitting" ? "Submitting…" : workspace ? "Submit request" : "Submit project brief"}
            <ArrowRight className="h-4 w-4" />
          </ActionButton>
        </div>
      </div>
    </form>
  );
}

import { expect, test, type Page } from "@playwright/test";

const turnstileStub = `
  window.turnstile = {
    render: function (_container, options) {
      Promise.resolve().then(function () {
        if (options && options.callback) {
          options.callback("playwright-project-brief-token");
        }
      });
      return "playwright-project-brief-widget";
    },
    reset: function () {},
    remove: function () {}
  };
`;

async function activateProjectForm(page: Page) {
  await page.locator("#project-form").scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: /Submit project brief/i })).toBeVisible();
}

async function activateTurnstile(page: Page) {
  await activateProjectForm(page);
  const verification = page.getByRole("group", {
    name: "Bot protection verification"
  });
  await verification.scrollIntoViewIfNeeded();
  await page.locator('[data-turnstile-wrapper="true"]').hover();
  await expect(page.locator('input[name="turnstileToken"]')).toHaveValue(
    "playwright-project-brief-token"
  );
}

test.beforeEach(async ({ page }) => {
  await page.route(
    "https://challenges.cloudflare.com/turnstile/v0/api.js**",
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: turnstileStub
      })
  );
});

test("package context survives the redesigned project brief and submits", async ({ page }) => {
  let submittedPayload: Record<string, unknown> | null = null;

  await page.route("**/api/leads", async (route) => {
    submittedPayload = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true })
    });
  });

  await page.goto(
    "/start-project?package=launch&estimateLow=995&estimateHigh=1695&timeline=6%E2%80%938%20weeks&addOns=Analytics"
  );

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Turn the idea into a clear build plan/i
    })
  ).toBeVisible();
  await activateProjectForm(page);
  await expect(page.getByText("Launch package", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("definition").filter({ hasText: "$995–$1,695" })
  ).toBeVisible();

  await expect(page.getByLabel("Selected package")).toHaveValue("launch");
  await expect(page.getByLabel("Estimated investment")).toHaveValue(
    "Launch website — CAD $995–$1,695"
  );
  await expect(page.getByLabel("Preferred timeline")).toHaveValue("6–8 weeks");

  await page.getByLabel("Your name").fill("Test Client");
  await page.getByLabel("Email").fill("client@example.com");
  await page.getByLabel("Business name").fill("Example Studio");
  await page.getByLabel("What are you building?").selectOption("Business website");
  await page.getByText("Custom design", { exact: true }).click();
  await page.getByText("Next.js development", { exact: true }).click();
  await expect(page.getByLabel("Custom design")).toBeChecked();
  await expect(page.getByLabel("Next.js development")).toBeChecked();
  await page
    .getByLabel("Business problem and goal")
    .fill("We need a clearer website that explains our services and generates qualified project inquiries.");
  await activateTurnstile(page);

  await page.getByRole("button", { name: /Submit project brief/i }).click();

  await expect(
    page.getByRole("heading", { name: /Your project is ready for review/i })
  ).toBeVisible();

  expect(submittedPayload).toMatchObject({
    name: "Test Client",
    email: "client@example.com",
    company: "Example Studio",
    projectType: "Business website",
    selectedPackage: "launch",
    budget: "Launch website — CAD $995–$1,695",
    timeline: "6–8 weeks",
    estimateLow: "995",
    estimateHigh: "1695",
    pricingTimeline: "6–8 weeks",
    addOns: "Analytics",
    servicesNeeded: ["Custom design", "Next.js development"]
  });
});

test("event demo context is imported, preselected, and sent with the project brief", async ({ page }) => {
  let submittedPayload: Record<string, unknown> | null = null;

  await page.route("**/api/leads", async (route) => {
    submittedPayload = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({ ok: true })
    });
  });

  await page.goto(
    "/start-project?package=landing-page&source=event-launch&design=Signal+Live+Event"
  );

  await activateProjectForm(page);
  await expect(page.getByText("Signal Live Event", { exact: true })).toBeVisible();
  await expect(page.getByText("Event Launch", { exact: true })).toBeVisible();
  await expect(page.getByText("Starter package", { exact: true }).first()).toBeVisible();
  await expect(page.getByLabel("What are you building?")).toHaveValue("Landing page");
  await expect(page.getByLabel("Selected package")).toHaveValue("starter");
  await expect(page.getByLabel("Estimated investment")).toHaveValue(
    "Starter / landing page — CAD $495–$895"
  );
  await expect(page.getByLabel("Preferred timeline")).toHaveValue("1–2 weeks");

  const routeFollowsForm = await page.evaluate(() => {
    const form = document.querySelector("form.project-brief-form");
    const route = document.querySelector("#project-route");
    if (!form || !route) return false;
    return Boolean(form.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(routeFollowsForm).toBe(true);

  await page.getByLabel("Your name").fill("Event Client");
  await page.getByLabel("Email").fill("event@example.com");
  await page
    .getByLabel("Business problem and goal")
    .fill("We need this event launch direction adapted into a branded registration page for our conference.");
  await activateTurnstile(page);
  await page.getByRole("button", { name: /Submit project brief/i }).click();

  await expect(
    page.getByRole("heading", { name: /Your project is ready for review/i })
  ).toBeVisible();

  expect(submittedPayload).toMatchObject({
    name: "Event Client",
    email: "event@example.com",
    projectType: "Landing page",
    selectedPackage: "starter",
    budget: "Starter / landing page — CAD $495–$895",
    timeline: "1–2 weeks",
    pricingTimeline: "1–2 weeks",
    addOns: "Project source: Event Launch | Design reference: Signal Live Event"
  });
});

test("invalid project briefs still surface field errors and focus the first field", async ({ page }) => {
  await page.goto("/start-project");
  await activateTurnstile(page);
  await page.getByRole("button", { name: /Submit project brief/i }).click();

  await expect(page.getByText("Enter your full name.", { exact: true })).toBeVisible();
  await expect(page.getByText("Enter a valid email address.", { exact: true })).toBeVisible();
  await expect(page.getByText("Select a project type.", { exact: true })).toBeVisible();
  await expect(page.getByText("Select an investment range.", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Your name")).toBeFocused();
});

test("the account entry points carry the selected project into the portal", async ({ page }) => {
  await page.goto("/start-project?package=growth&timeline=8%20weeks&source=website-redesign");
  const destination = "/portal/requests/new?package=growth&timeline=8+weeks&source=website-redesign";

  for (const [label, pathname] of [
    ["Start in your workspace", "/sign-up"],
    ["Sign in", "/login"]
  ]) {
    const link = page.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", `${pathname}?${new URLSearchParams({ next: destination })}`);
  }
});

test("pricing cards and account links carry the same CAD estimate", async ({ page }) => {
  await page.goto("/pricing");
  const cases = [
    ["starter", "495", "895", "$495–$895"],
    ["launch", "995", "1695", "$995–$1,695"],
    ["growth", "2495", "3995", "$2,495–$3,995"],
    ["custom", "3995", null, "$3,995+"]
  ] as const;

  for (const [id, low, high, range] of cases) {
    await expect(page.getByText(`CAD ${range}`, { exact: true }).filter({ visible: true })).toHaveCount(1);
    const link = page.locator(`a[href^="/start-project?package=${id}&"]:visible`);
    const params = new URL(await link.getAttribute("href") ?? "", page.url()).searchParams;
    expect(params.get("estimateLow")).toBe(low);
    expect(params.get("estimateHigh")).toBe(high);
  }

  const custom = page.locator('a[href^="/start-project?package=custom&"]:visible');
  await page.goto((await custom.getAttribute("href"))!);
  await activateProjectForm(page);
  await expect(page.getByLabel("Estimated investment")).toHaveValue("Custom portal / system — CAD $3,995+");
  for (const label of ["Sign in", "Start in your workspace"]) {
    const href = await page.getByRole("link", { name: label, exact: true }).getAttribute("href");
    const next = new URL(href!, page.url()).searchParams.get("next");
    const params = new URL(next!, page.url()).searchParams;
    expect(params.get("package")).toBe("custom");
    expect(params.get("estimateLow")).toBe("3995");
    expect(params.has("estimateHigh")).toBe(false);
  }
});

test("care requests use monthly pricing", async ({ page }) => {
  await page.goto("/services/care-plans");
  await expect(page.getByText("From CAD $65/mo", { exact: true })).toBeVisible();
  const link = page.locator('a[href="/start-project?source=care-plans"]').first();
  await page.goto((await link.getAttribute("href"))!);
  await activateProjectForm(page);
  await expect(page.getByLabel("Estimated investment")).toHaveValue("Website care — from CAD $65/mo");
  await expect(page.getByLabel("Selected package")).toHaveValue("");
});

test("a dashboard brief carries the exact example and only its current features", async ({ page }) => {
  await page.route("**/api/leads", route => route.fulfill({ status: 201, json: { ok: true } }));
  await page.goto("/dashboards/sales");
  await page.getByRole("link", { name: "Use this design" }).click();
  for (const label of ["Start in your workspace", "Sign in"]) {
    const link = page.getByRole("link", { name: label, exact: true });
    await expect(link).toHaveAttribute("href", /Orbit/);
    const next = new URL((await link.getAttribute("href"))!, page.url()).searchParams.get("next");
    const destination = new URL(next!, page.url());
    expect(destination.pathname).toBe("/portal/requests/new");
    expect(destination.searchParams.get("dashboard")).toBe("sales");
  }

  await page.getByRole("link", { name: "Submit a brief as a guest" }).click();
  const example = page.getByLabel("Dashboard example");
  await expect(example).toHaveValue("sales");
  await page.getByText("Revenue forecasts", { exact: true }).click();
  await expect(page.getByLabel("Revenue forecasts")).toBeChecked();
  await example.selectOption("inventory");
  await expect(page.getByLabel("Revenue forecasts")).toHaveCount(0);
  await page.getByText("Low stock alerts", { exact: true }).click();
  await page.getByLabel("Your name").fill("Test Client");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Estimated investment").selectOption("Not sure yet");
  await page.getByLabel("Business problem and goal").fill("Tell us when inventory runs low at our stores.");
  await activateTurnstile(page);
  const posted = page.waitForRequest("**/api/leads");
  await page.getByRole("button", { name: /Submit project brief/i }).click();
  expect((await posted).postDataJSON()).toMatchObject({
    projectType: "Client portal or dashboard",
    dashboardSlug: "inventory",
    addOns: "Project source: Dashboard Gallery | Design reference: Depot — Stock control",
    servicesNeeded: ["Low stock alerts"]
  });
});

test("old dashboard links prefill the example and allow switching to a custom brief", async ({ page }) => {
  await page.goto("/start-project?source=dashboard-gallery&design=Orbit+%E2%80%94+Sales+pipeline");
  await activateProjectForm(page);
  const example = page.getByLabel("Dashboard example");
  await expect(example).toHaveValue("sales");
  await expect(example.locator("option")).toHaveCount(7);
  await example.selectOption("");
  await expect(page.locator('input[name="addOns"]')).not.toHaveValue(/Orbit/);
  await example.selectOption("inventory");
  await page.getByLabel("What are you building?").selectOption("Business website");
  await expect(example).toHaveCount(0);
  await expect(page.locator('input[name="addOns"]')).not.toHaveValue(/Depot|Orbit/);
});

async function submitBrief(page: Page) {
  await page.route("**/api/leads", route => route.fulfill({ status: 201, json: { ok: true } }));
  await page.getByLabel("Your name").fill("Demo Client");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Business problem and goal").fill("We need support for our studio website.");
  await activateTurnstile(page);
  const posted = page.waitForRequest("**/api/leads");
  await page.getByRole("button", { name: /Submit project brief/i }).click();
  return (await posted).postDataJSON();
}

test("monthly rates follow the customer from pricing through account links and guest submission", async ({ page }) => {
  await page.goto("/pricing");
  const plan = page.getByRole("group", { name: "Monthly service planner" });
  await expect(plan.getByRole("button")).toHaveCount(6);
  await plan.getByRole("button", { name: /Google Ads management/ }).click();
  await expect(plan.getByRole("status")).toContainText("CAD $310/mo");
  await plan.getByRole("link", { name: "Request this plan" }).click();
  await activateProjectForm(page);
  await expect(page.getByLabel("Monthly estimate")).toHaveValue("CAD $310/mo");
  for (const name of ["Start in your workspace", "Sign in"]) {
    const href = await page.getByRole("link", { name, exact: true }).getAttribute("href");
    const next = new URL(href!, page.url()).searchParams.get("next")!;
    expect(new URL(next, page.url()).searchParams.get("monthly")).toBe("maintenance,ads");
  }
  await page.getByText(/Website maintenance · \$65/).click();
  await expect(page.getByLabel("Monthly estimate")).toHaveValue("CAD $245/mo");
  expect(await submitBrief(page)).toMatchObject({
    projectType: "Monthly services", monthlyServices: ["ads"], budget: "CAD $245/mo", selectedPackage: ""
  });
});

test("booking demo and quote keep monthly support separate from setup", async ({ page }) => {
  await page.goto("/services/online-booking");
  await page.getByRole("button", { name: /Studio session/ }).click();
  await page.getByRole("button", { name: /Tue/ }).click();
  await page.getByRole("button", { name: "2:00 pm" }).click();
  await page.getByRole("button", { name: "Confirm sample booking" }).click();
  await expect(page.getByText("Studio session · Tue, March 9 · 2:00 pm · 60 min")).toBeVisible();
  await page.getByRole("button", { name: "Change appointment" }).click();
  await expect(page.getByRole("button", { name: "2:00 pm" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Request booking setup" }).click();
  await activateProjectForm(page);
  await page.getByText("Appointment reminders", { exact: true }).click();
  await page.getByText(/Dashboard and application support · \$195/).click();
  expect(await submitBrief(page)).toMatchObject({
    projectType: "Online booking system", budget: "Booking setup — From CAD $495",
    servicesNeeded: ["Appointment reminders"], monthlyServices: ["support"]
  });
});

test("construction pricing opens an editable contractor brief and submits selected features", async ({ page }) => {
  await page.goto("/industries/construction");
  await page.locator("#pricing").getByRole("link", { name: /Estimate workflow/ }).click();
  await activateProjectForm(page);
  await expect(page.getByLabel("Selected package")).toHaveValue("growth");
  await expect(page.getByLabel("Estimate calculator")).toBeChecked();
  await page.getByText("Job site photo uploads", { exact: true }).click();
  const data = await submitBrief(page);
  expect(data).toMatchObject({
    projectType: "Business website",
    selectedPackage: "growth",
    servicesNeeded: ["Quote request form", "Project gallery", "Service area checker", "Estimate calculator", "Quote follow-up automation"]
  });
  expect(data.addOns).toContain("Project source: Construction");
  expect(data.addOns).toContain("TrueNorth Contractor Pro");
});

test("construction dispatch links carry the Relay dashboard into the workspace", async ({ page }) => {
  await page.goto("/industries/construction");
  await page.locator("#pricing").getByRole("link", { name: /Crew dashboard/ }).click();
  await activateProjectForm(page);
  await expect(page.getByLabel("Dashboard example")).toHaveValue("field-service");
  await expect(page.getByLabel("Crew assignments")).toBeChecked();
  const href = await page.getByRole("link", { name: "Sign in", exact: true }).getAttribute("href");
  const next = new URL(href!, page.url()).searchParams.get("next")!;
  const params = new URL(next, page.url()).searchParams;
  expect(params.get("source")).toBe("construction");
  expect(params.get("dashboard")).toBe("field-service");
});

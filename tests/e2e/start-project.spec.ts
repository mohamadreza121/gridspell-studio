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
    "/start-project?package=launch&estimateLow=1800&estimateHigh=3000&timeline=6%E2%80%938%20weeks&addOns=Analytics"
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
    page.getByRole("definition").filter({ hasText: "$1,800–$3,000" })
  ).toBeVisible();

  await expect(page.getByLabel("Selected package")).toHaveValue("launch");
  await expect(page.getByLabel("Estimated investment")).toHaveValue(
    "Launch website — CAD $1,800–$3,000"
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
    budget: "Launch website — CAD $1,800–$3,000",
    timeline: "6–8 weeks",
    estimateLow: "1800",
    estimateHigh: "3000",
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
    "Starter / landing page — CAD $950+"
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
    budget: "Starter / landing page — CAD $950+",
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

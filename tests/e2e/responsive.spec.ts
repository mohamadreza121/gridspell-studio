import { expect, test, type Page } from "@playwright/test";

const publicRoutes = [
  "/",
  "/work",
  "/work/desa-foam-insulation",
  "/work/gridspell-studio",
  "/work/network-engineering-portfolio",
  "/services",
  "/services/business-websites",
  "/services/website-redesign",
  "/services/landing-pages",
  "/services/client-portals",
  "/services/full-stack-apps",
  "/services/care-plans",
  "/process",
  "/pricing",
  "/about",
  "/insights",
  "/insights/professional-website-cost-canada",
  "/insights/template-website-vs-custom-website",
  "/contact",
  "/start-project",
  "/privacy",
  "/terms"
];

const runtimeProblemPattern =
  /hydration failed|server rendered html didn't match|not an animatable value/i;

const turnstileStub = `
  window.turnstile = {
    render: function (_container, options) {
      Promise.resolve().then(function () {
        if (options && options.callback) {
          options.callback("playwright-responsive-token");
        }
      });
      return "playwright-responsive-widget";
    },
    reset: function () {},
    remove: function () {}
  };
`;

function isSmallPhoneProject(projectName: string) {
  return projectName === "small-phone-chromium";
}

async function expectHomepageContent(page: Page) {
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1, name: /Websites that sell/i })).toBeVisible();
  await expect(main.getByText(/we design and build websites, business dashboards, and custom web apps/i)).toBeVisible();
  await expect(main.getByRole("link", { name: "Start a project", exact: true })).toBeInViewport();
  await expect(main.getByRole("group", { name: "Dashboard examples" })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Send us your brief." })).toBeVisible();
}

test.describe("responsive marketing pages", () => {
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

  for (const route of publicRoutes) {
    test(`${route} fits the viewport without runtime rendering errors`, async ({ page }, testInfo) => {
      const runtimeProblems: string[] = [];

      page.on("console", (message) => {
        if (runtimeProblemPattern.test(message.text())) {
          runtimeProblems.push(message.text());
        }
      });

      page.on("pageerror", (error) => {
        if (runtimeProblemPattern.test(error.message)) {
          runtimeProblems.push(error.message);
        }
      });

      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body")).toBeVisible();
      await page.waitForTimeout(250);

      if (route === "/") {
        await expectHomepageContent(page);
      }

      if (route === "/services/business-websites") {
        await expect(
          page.getByRole("heading", {
            level: 1,
            name: /A website that makes the business feel established/i
          })
        ).toBeVisible();
        await expect(page.getByText("The decision system", { exact: true })).toBeVisible();
        await expect(page.getByText("What ships", { exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: /Start a business website/i })).toBeVisible();
      } else if (route.startsWith("/services/")) {
        await expect(page.getByText("Why it matters", { exact: true }).first()).toBeVisible();
        await expect(page.getByText("Outcomes", { exact: true }).first()).toBeVisible();
        await expect(page.getByText("Core deliverables", { exact: true }).first()).toBeVisible();
      }

      if (route === "/start-project") {
        await expect(
          page.getByRole("heading", {
            level: 1,
            name: /Turn the idea into a clear build plan/i
          })
        ).toBeVisible();
        await expect(page.getByText("Structured intake", { exact: true })).toBeVisible();
        await page.locator("#project-form").scrollIntoViewIfNeeded();
        await expect(page.getByRole("button", { name: /Submit project brief/i })).toBeVisible();
      }

      if (isSmallPhoneProject(testInfo.project.name) && route === "/") {
        const tinyMenuButton = page.locator('label[for="tiny-phone-nav-toggle"].tiny-phone-nav__button');
        const tinyMenuToggle = page.locator("#tiny-phone-nav-toggle");
        const tinyMenuPanel = page.locator(".tiny-phone-nav__panel");
        const tinyMenuClose = page.locator('label[for="tiny-phone-nav-toggle"].tiny-phone-nav__close');

        await expect(tinyMenuButton).toBeVisible();
        await tinyMenuButton.click();
        await expect(tinyMenuToggle).toBeChecked();
        await expect(tinyMenuPanel).toBeVisible();
        await expect(tinyMenuPanel.getByRole("link", { name: /Start a project/i })).toBeVisible();
        await expect(tinyMenuPanel.getByRole("link", { name: /Client login/i })).toBeVisible();
        await expect(tinyMenuPanel.getByRole("link", { name: /hello@gridspellstudio\.com/i })).toBeVisible();
        await tinyMenuClose.click();
        await expect(tinyMenuToggle).not.toBeChecked();
        await expect(tinyMenuPanel).toBeHidden();
      }

      if (isSmallPhoneProject(testInfo.project.name) && route === "/pricing") {
        await expect(page.getByRole("heading", { level: 1, name: /^Price the right build\.$/i })).toBeVisible();
        await expect(page.getByText(/Investment system · CAD/i)).toHaveCount(0);
      }

      if (route === "/work/gridspell-studio") {
        await expect(page.getByRole("heading", { level: 1, name: /GridSpell Studio/i })).toBeVisible();
        await expect(page.getByText(/studio website that proves the offer/i)).toBeVisible();
      }

      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));

      expect(dimensions.scrollWidth, `${route} is wider than the browser viewport`).toBeLessThanOrEqual(dimensions.clientWidth + 2);
      expect(runtimeProblems, `${route} logged a hydration or Motion rendering error`).toEqual([]);
    });
  }
});

test("phone navigation scrolls vertically without drifting sideways", async ({ page }) => {
  const width = page.viewportSize()?.width ?? 0;
  test.skip(!width || width >= 768, "Phone menus only");
  await page.goto("/");

  const tiny = width < 380;
  const menu = page.locator(tiny ? ".tiny-phone-nav__panel" : "#gridspell-menu");
  const open = tiny
    ? page.locator(".tiny-phone-nav__button")
    : page.getByRole("button", { name: "Open navigation" });
  await open.tap();
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS("overflow-x", "hidden");
  await expect(menu).toHaveCSS("overscroll-behavior-x", "none");

  // A decorative glow used to add 112px of horizontal travel inside the dialog.
  const offset = await menu.evaluate((panel) => {
    panel.scrollTo({ left: 150, top: panel.scrollHeight, behavior: "instant" });
    return { extraWidth: panel.scrollWidth - panel.clientWidth, x: panel.scrollLeft, y: panel.scrollTop };
  });
  expect(offset.extraWidth).toBe(0);
  expect(offset.x).toBe(0);
  expect(offset.y).toBeGreaterThan(0);
  await expect(menu.getByRole("link", { name: /Start a project/i })).toBeInViewport();

  const close = tiny
    ? page.locator(".tiny-phone-nav__close")
    : page.getByRole("button", { name: "Close navigation" });
  await close.tap();
  await expect(menu).toBeHidden();
});

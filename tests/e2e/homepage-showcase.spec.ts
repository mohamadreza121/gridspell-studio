import { expect, test } from "@playwright/test";

import { landingPageConcepts } from "../../src/config/landing-pages";
import { featuredProjects } from "../../src/config/work";

test("the homepage introduces the studio and presents its work in reading order", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(/Websites that sell\.\s*Tools that work\./);
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Bring customers in.",
    "See what needs attention.",
    "Connect the workflow.",
    "Send us your brief."
  ]);
  await expect(main.getByText(/design anatomy|admin view/i)).toHaveCount(0);

  await main.getByRole("link", { name: "Explore what we build" }).click();
  await expect(page).toHaveURL(/#websites$/);
  const websites = main.getByRole("region", { name: "Bring customers in." });
  await expect(websites.getByRole("link", { name: "Read case study for DESA Foam Insulation" })).toHaveAttribute("href", "/work/desa-foam-insulation");
  await expect(websites.getByRole("link", { name: /casa ember/i })).toHaveAttribute("href", "/demo/restaurant-local");
  await expect(websites.getByRole("link", { name: /pulse drip/i })).toHaveAttribute("href", "/demo/ecommerce-drop");
  await expect(websites.getByRole("link", { name: "Explore landing page catalog" })).toHaveAttribute("href", "/landing-pages");
});

test("the showcase includes all website examples and supports direct navigation", async ({ page }) => {
  await page.goto("/#websites");
  const rail = page.getByRole("region", { name: "Website showcase" });
  const links = await rail.getByRole("link").evaluateAll((items) => items.map((item) => item.getAttribute("href")));
  expect(links).toHaveLength(15);
  expect(new Set(links)).toEqual(new Set([
    ...featuredProjects.filter(({ slug }) => slug !== "gridspell-studio").map(({ slug }) => `/work/${slug}`),
    ...landingPageConcepts.map(({ demoHref }) => demoHref)
  ]));

  const controls = page.getByRole("navigation", { name: "Website showcase controls" });
  await controls.getByRole("button", { name: "Landing pages" }).click();
  await expect(controls.getByLabel(/Contractor Pro, 4 of 15/)).toBeVisible();
  await expect(rail.getByRole("link", { name: "Open live demo for Contractor Pro" })).toBeInViewport();
  await controls.getByRole("button", { name: "Next website" }).click();
  await expect(controls.getByLabel(/SaaS Modern, 5 of 15/)).toBeVisible();

  await rail.focus();
  await rail.press("End");
  await expect(controls.getByLabel(/Event Launch, 15 of 15/)).toBeVisible();
  await expect(controls.getByRole("button", { name: "Next website" })).toHaveAttribute("aria-disabled", "true");
  await expect(rail.getByRole("link", { name: "Open live demo for Event Launch" })).toBeInViewport();
  await rail.press("Home");
  await expect(controls.getByLabel(/DESA Foam Insulation, 1 of 15/)).toBeVisible();
});

test("desktop scroll moves the G and sweeps through the pinned gallery", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Desktop fine-pointer scroll rail");
  await page.goto("/");
  const track = page.locator('[data-scroll-driven="true"]');
  await expect(track).toHaveCount(1);
  const mark = page.locator('svg:has(#home-mark-gradient)');
  const markTransform = () => mark.evaluate((element) => getComputedStyle(element).transform);
  const openingTransform = await markTransform();

  await track.evaluate((element) => {
    const dock = element.firstElementChild!;
    const dockTop = parseFloat(getComputedStyle(dock).top);
    window.scrollTo({
      top: element.getBoundingClientRect().top + window.scrollY - dockTop + 340,
      behavior: "instant"
    });
  });
  await expect(page.getByLabel(/Network Engineering Portfolio, 3 of 15/)).toBeVisible();
  await expect.poll(markTransform).not.toBe(openingTransform);
  const transition = page.locator("#dashboards > div > div").first();
  await expect(transition).toHaveCSS("animation-name", /lift-section-content$/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(track).toHaveCount(0);
  await expect(mark).toHaveCSS("animation-name", "none");
  await expect(transition).toHaveCSS("animation-name", "none");
});

test("dashboard examples show distinct business data and working record filters", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("link", { name: "Explore all dashboards" })).toHaveAttribute("href", "/dashboards");
  const examples = page.getByRole("group", { name: "Dashboard examples" });
  const scenarios = [
    ["Field service", "Work orders closed this week", "Recent work orders", "Unassigned", "Inspect rooftop unit"],
    ["Sales & CRM", "Open opportunities by stage", "Recent opportunities", "Follow up", "Harbour Supply"],
    ["Inventory & assets", "Tracked items by location", "Recently updated stock", "Low stock", "Network switches"]
  ] as const;

  for (const [label, chart, tableName, filter, otherRecord] of scenarios) {
    const tab = examples.getByRole("button", { name: label });
    await tab.focus();
    await tab.press("Enter");
    await expect(tab).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText(chart, { exact: true })).toBeVisible();
    const table = page.getByRole("table", { name: tableName });
    const controls = page.getByRole("group", { name: "Filter example records" });
    await expect(table.locator("tbody tr")).toHaveCount(4);
    await controls.getByRole("button", { name: filter }).click();
    await expect(table.locator("tbody tr")).toHaveCount(2);
    await expect(table.getByRole("rowheader", { name: new RegExp(otherRecord) })).toHaveCount(0);
  }
});

test("the booking example carries the selected time through to confirmation", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const demo = page.getByRole("region", { name: "Connect the workflow." });
  await demo.getByRole("button", { name: "2:00 p.m." }).click();
  await demo.getByRole("button", { name: "Preview booking" }).click();
  await expect(demo.getByRole("status")).toHaveText("2:00 p.m. reserved in the demo calendar");
  await expect(demo.getByText("Email preview · Your 2:00 p.m. appointment is confirmed.")).toBeVisible();
  await demo.getByRole("button", { name: "Try another time" }).click();
  await expect(demo.getByRole("button", { name: "9:00 a.m." })).toBeEnabled();
});

test.describe("homepage without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the service story and project link render before hydration", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(main.getByRole("heading", { name: "Send us your brief." })).toBeVisible();
    await expect(main.getByRole("link", { name: "Start a project", exact: true })).toHaveAttribute("href", "/start-project");
  });
});

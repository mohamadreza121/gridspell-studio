import { expect, test } from "@playwright/test";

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
  await expect(websites.getByRole("link", { name: /read case study/i })).toHaveAttribute("href", "/work/desa-foam-insulation");
  await expect(websites.getByRole("link", { name: /casa ember/i })).toHaveAttribute("href", "/demo/restaurant-local");
  await expect(websites.getByRole("link", { name: /pulse drip/i })).toHaveAttribute("href", "/demo/ecommerce-drop");
  await expect(websites.getByRole("link", { name: "Explore landing page catalog" })).toHaveAttribute("href", "/landing-pages");
});

test("dashboard examples show distinct business data and working record filters", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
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

import { expect, test } from "@playwright/test";

test("gallery filters examples and carries a design into the guest brief", async ({ page }) => {
  await page.goto("/dashboards");
  await expect(page.locator("main article")).toHaveCount(6);
  await page.getByRole("button", { name: "Next preview" }).click();
  await expect(page.getByRole("link", { name: "Try Relay demo" })).toHaveAttribute(
    "href",
    "/dashboards/field-service"
  );
  const hero = page.locator("main section[data-palette]");
  await expect(hero).toHaveAttribute("data-palette", "field-service");
  await expect(hero.getByRole("link", { name: "Try Relay", exact: true })).toHaveAttribute(
    "href",
    "/dashboards/field-service"
  );
  const phase = hero.getByRole("button", { name: "Show Phase" });
  if (await phase.isVisible()) {
    await phase.click();
    await expect(hero).toHaveAttribute("data-palette", "projects");
    await expect(phase).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByRole("button", { name: "Operations", exact: true }).click();
  await expect(page.locator("main article")).toHaveCount(2);
  await page.getByRole("link", { name: "Open Depot dashboard" }).click();
  await expect(page.locator('[data-design="inventory"]')).toBeVisible();
  await page.getByRole("link", { name: "Use this design" }).click();
  await expect(page.getByRole("link", { name: "Start in your workspace" })).toHaveAttribute(
    "href",
    /Depot/
  );
  await page.getByRole("link", { name: "Submit a brief as a guest" }).click();
  await expect(page.locator('select[name="projectType"]')).toHaveValue("Client portal or dashboard");
  await expect(page.locator('input[name="addOns"]')).toHaveValue(/Depot — Stock control/);
});

test("all six demos fit the screen and respond to changes in sample data", async ({ page }) => {
  const open = async (slug: string) => {
    await page.goto("/dashboards/" + slug);
    const canvas = page.locator("[data-design]");
    await expect(canvas).toHaveAttribute("data-design", slug);
    expect(await canvas.evaluate((el) => el.scrollWidth - el.clientWidth), slug).toBeLessThanOrEqual(1);
    await expect(page.getByRole("link", { name: "Use this design" })).toBeInViewport();
  };
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await open("sales");
  const chart = page.getByRole("slider", { name: "Inspect monthly revenue" });
  await chart.focus();
  await chart.press("End");
  await expect(chart).toHaveAttribute("aria-valuetext", /Dec.*86,000/);
  await button("6 months").click();
  await expect(page.getByText("$366,000")).toBeVisible();
  await page.getByLabel("Stage for Arc Studios").selectOption({ label: "Won" });
  await expect(page.locator("strong[aria-live]")).toHaveText("$26,600");
  await button("Reset demo").click();
  await expect(page.locator("strong[aria-live]")).toHaveText("$51,400");
  await open("field-service");
  await button("Locate Willow Court").click();
  await button("Dispatch Crew 04").click();
  await expect(page.getByRole("status")).toContainText("Crew 04 en route");
  await open("bookings");
  await button("Book Elise Roy at 09:00").click();
  await expect(page.getByRole("status")).toContainText("booked with Elise Roy");
  await button("Tue 10").click();
  await expect(page.getByText("4 open")).toBeVisible();
  await open("inventory");
  await button("Receive 24 units").click();
  await expect(page.getByRole("status")).toContainText("32 of 100");
  await open("orders");
  await button("Retail").click();
  await button("Ship order TS-9022").click();
  await expect(page.getByRole("status")).toContainText("0 awaiting shipment");
  await open("projects");
  await page.getByRole("button", { name: /Engineering/ }).click();
  await page.getByText("Import products").click();
  await expect(page.getByText("6 / 15")).toBeVisible();
});

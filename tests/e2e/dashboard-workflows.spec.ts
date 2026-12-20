import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const click = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).click();

test("sales forecasts, filters, exports and undo follow the same opportunities", async ({
  page
}) => {
  await page.goto("/dashboards/sales");
  await click(page, "Add deal");
  await page.getByLabel("Company").fill("Juniper");
  await page.getByLabel("Deal value (CAD)").fill("10000");
  await page
    .getByRole("combobox", { name: "Stage", exact: true })
    .selectOption({ label: "Proposal" });
  await click(page, "Save opportunity");
  await expect(page.getByText("$32,340 weighted forecast")).toBeVisible();
  await page.getByLabel("Search deals or owners").fill("Juniper");
  await page.getByLabel("Stage for Juniper").selectOption({ label: "Won" });
  await expect(page.locator("strong[aria-live]")).toHaveText("$51,400");
  const download = page.waitForEvent("download");
  await click(page, "Export CSV");
  const csv = await readFile(await (await download).path(), "utf8");
  expect(csv).toContain('"Juniper","Maya Chen","10000","Won"');
  expect(csv).not.toContain("Northline");
  await click(page, "Activity · 2");
  await click(page, "Undo last change");
  await page.keyboard.press("Escape");
  await expect(page.locator("strong[aria-live]")).toHaveText("$61,400");
});

test("a dispatch reserves a crew until the work is completed", async ({ page }) => {
  await page.goto("/dashboards/field-service");
  await page.getByLabel("Available crew").selectOption("Crew 12");
  await click(page, "Dispatch Crew 12");
  await click(page, "Locate Willow Court");
  await expect(
    page.getByLabel("Available crew").locator('option[value="Crew 12"]')
  ).toHaveCount(0);
  await click(page, "Locate Kingston Works");
  await click(page, "Mark on site");
  await click(page, "Complete job");
  await expect(page.getByRole("status")).toContainText("Crew 12 complete");
  await click(page, "Locate Willow Court");
  await expect(
    page.getByLabel("Available crew").locator('option[value="Crew 12"]')
  ).toHaveCount(1);
});

test("receiving a partial reorder reconciles incoming and available inventory", async ({
  page
}) => {
  await page.goto("/dashboards/inventory");
  await page.getByRole("button", { name: /Reorder low stock/ }).click();
  await click(page, "Adjust Fasteners");
  await page.getByLabel("Units (max 92)").fill("12");
  await click(page, "Record movement");
  await expect(page.getByRole("status")).toContainText(
    "20 of 100 units · Minimum 20 · 40 on order"
  );
  await click(page, "Adjust Fasteners");
  await page.getByRole("combobox", { name: "Movement", exact: true }).selectOption("out");
  await page.getByLabel("Units (max 20)").fill("21");
  await click(page, "Record movement");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Units (max 20)").fill("4");
  await click(page, "Record movement");
  await expect(page.getByRole("status")).toContainText("16 of 100");
  await click(page, "Reset demo");
  await expect(page.getByRole("status")).toHaveText("8 of 100 units · Minimum 20");
});

test("a booking can move to another open slot and be paid", async ({ page }) => {
  await page.goto("/dashboards/bookings");
  await click(page, "Fill first opening");
  await click(page, "Manage Emma D. at 09:00 with Elise Roy");
  await page.getByLabel("Appointment time").selectOption({ index: 1 });
  await click(page, "Save visit");
  await expect(page.getByRole("status")).toContainText("Rescheduled");
  await expect(
    page.getByRole("button", { name: "Book Elise Roy at 09:00" })
  ).toBeVisible();
  await page.getByRole("button", { name: /Manage Emma D/ }).click();
  await click(page, "Record $65 payment");
  await expect(page.getByText(/booked · \$65 collected/)).toBeVisible();
});

test("held orders require review before packing and shipping", async ({ page }) => {
  await page.goto("/dashboards/orders");
  await click(page, "Review hold");
  await expect(page.getByRole("button", { name: /Ship with/ })).toHaveCount(0);
  await page.getByLabel("Carrier").selectOption("UPS");
  await click(page, "Confirm address & release");
  await click(page, "Mark packed");
  await click(page, "Ship with UPS");
  await expect(page.getByText(/Tracking DEMO-9023-CA/)).toBeVisible();
  await click(page, "Close panel");
  await expect(page.getByRole("status")).toContainText("3 awaiting shipment");
});

test("project risks and timeline reflect task changes", async ({ page }) => {
  await page.goto("/dashboards/projects");
  await page.getByRole("button", { name: /Review risks/ }).click();
  await click(page, "Edit Review prototype");
  await click(page, "Clear blocker");
  await page.getByRole("button", { name: /Back to Design/ }).click();
  await page.getByLabel("Review prototype", { exact: true }).check();
  await click(page, "Add task");
  await page.getByLabel("Task title").fill("Check imagery");
  await page.getByLabel("Due day in June").fill("10");
  await click(page, "Save task");
  await expect(page.getByText("6 / 16")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Design · Product pages, June 3 to 10/ })
  ).toBeVisible();
});

test("Orbit keeps closed revenue separate from projected sales, including undo", async ({
  page
}) => {
  await page.goto("/dashboards/sales");
  const chart = page.getByRole("slider", { name: "Inspect monthly revenue" });
  await expect(chart).toHaveAttribute("aria-valuetext", /Dec.*86,000/);
  await click(page, "Model forecast");
  await page.getByRole("slider", { name: "Proposal win rate" }).press("End");
  await expect(page.getByRole("dialog")).toContainText("$118,780");
  await click(page, "Apply forecast");
  await expect(page.getByText("$32,780 weighted forecast")).toBeVisible();
  await expect(chart).toHaveAttribute("aria-valuetext", /Dec.*86,000/);
  await page.getByLabel("Stage for Arc Studios").selectOption({ label: "Won" });
  await expect(chart).toHaveAttribute("aria-valuetext", /Dec.*110,800/);
  await expect(page.getByText("$618,800", { exact: true })).toBeVisible();
  await expect(page.getByText("$7,980 weighted forecast")).toBeVisible();
  await click(page, "December breakdown");
  const panel = page.getByRole("dialog");
  await expect(panel).toContainText("$74,400");
  await expect(panel).toContainText("$24,800");
  await expect(panel).toContainText("$110,800");
  await click(page, "Close panel");
  await click(page, "Show Won deals");
  await expect(page.getByText("Opportunities · 2")).toBeVisible();
  await click(page, "Undo edit");
  await expect(chart).toHaveAttribute("aria-valuetext", /Dec.*86,000/);
  await expect(page.getByText("Opportunities · 1")).toBeVisible();
});

test("Relay advances route time and checks the response deadline", async ({ page }) => {
  await page.goto("/dashboards/field-service");
  await click(page, "Dispatch Crew 04");
  await click(page, "Advance 10 min");
  await expect(page.getByText(/Crew 04 to Kingston Works/)).toContainText("6 min");
  await click(page, "Advance 10 min");
  await expect(page.getByRole("status")).toContainText("Crew 04 on site");
  await expect(page.getByText("Arrived 09:26 · 4 min to spare")).toBeVisible();
  await click(page, "Undo");
  await expect(page.getByRole("status")).toContainText("en route");
});

test("Depot nets incoming units against demand by supplier", async ({ page }) => {
  await page.goto("/dashboards/inventory");
  await click(page, "Days left");
  await expect(page.getByRole("button", { name: /Bin B02/ })).toContainText("2d");
  await click(page, "Plan purchase");
  await page.getByRole("combobox", { name: "Supplier" }).selectOption("Forge Hardware");
  await click(page, "Order 2 items · $552");
  await expect(page.getByRole("status")).toContainText("32 on order");
  await click(page, "Plan purchase");
  await expect(page.getByRole("button", { name: "Already covered" })).toBeDisabled();
});

test("Tide reconciles the chart with orders, shipping and day filters", async ({
  page
}) => {
  await page.goto("/dashboards/orders");
  await click(page, "New order");
  await click(page, "Add order · $36");
  const sunday = page.getByRole("button", { name: /Sun orders/ });
  await expect(sunday).toHaveAccessibleName(/314 waiting/);
  await sunday.click();
  await expect(page.getByText("Fulfilment · 4")).toBeVisible();
  await click(page, "Ship order TS-9025");
  await expect(sunday).toHaveAccessibleName(/278 waiting/);
});

test("Maison reconciles payments and the weekly statement", async ({ page }) => {
  await page.goto("/dashboards/bookings");
  const balances = page.getByRole("button", { name: /Review balances/ });
  const initial = await balances.innerText();
  await balances.click();
  await page.getByRole("button", { name: "Review $85" }).first().click();
  await click(page, "Record $85 payment");
  await expect(balances).not.toHaveText(initial);
  await expect(page.getByText(/booked · \$85 collected/)).toBeVisible();
  await click(page, "Undo");
  await expect(balances).toHaveText(initial);
});

test("Phase rebalances outstanding tasks between people", async ({ page }) => {
  await page.goto("/dashboards/projects");
  await page.getByRole("button", { name: /Elena Patel.*2 open/ }).click();
  await click(page, "Edit Hand off designs");
  await page.getByRole("combobox", { name: "Assignee" }).selectOption("Ruby Li");
  await click(page, "Save task");
  await page.getByRole("button", { name: /Ruby Li.*1 open/ }).click();
  await expect(page.getByText("Hand off designs", { exact: true })).toBeVisible();
});

import { expect, test } from "@playwright/test";

test("contractor comparison reveals both stages of the same room", async ({ page }) => {
  await page.goto("/demo/contractor-pro");
  const slider = page.getByRole("slider", { name: /Compare framing/ });
  await slider.scrollIntoViewIfNeeded();
  const photos = page.locator("#proof img");
  await expect(photos).toHaveCount(2);
  await photos.evaluateAll((images: HTMLImageElement[]) =>
    Promise.all(images.map((img) => img.decode()))
  );
  await expect(slider).toHaveValue("50");
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("51");
  await expect(page.locator("#proof button")).toHaveCount(0);
  await expect(page.locator("#proof")).not.toContainText(/before|after|split/i);
  for (const [key, value] of [
    ["Home", "0"],
    ["End", "100"]
  ]) {
    await slider.press(key);
    await expect(slider).toHaveValue(value);
    await expect(photos.last()).toHaveCSS(
      "clip-path",
      "inset(0px " + (100 - Number(value)) + "% 0px 0px)"
    );
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth)
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("contractor project selection, area check and sample brief work locally", async ({
  page
}) => {
  await page.goto("/demo/contractor-pro");
  const selector = page.getByRole("button", { name: "A quieter downstairs" });
  if (page.viewportSize()!.width > 760) {
    await selector.click();
    await expect(selector).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#projects article:visible")).toHaveCount(1);
  } else {
    await expect(page.locator("#projects article:visible")).toHaveCount(4);
  }
  await page
    .locator("#projects article")
    .filter({ hasText: "A quieter downstairs" })
    .getByRole("link")
    .click();
  await expect(page.getByLabel("Type of work").locator("option:checked")).toHaveText(
    "Basement finishing"
  );
  const area = page.getByLabel("Area (sq ft)");
  await area.fill("500");
  const estimate = page.locator("#calculator strong");
  await expect(estimate).toHaveText("CAD $45,000 – $54,000");
  await page.getByRole("combobox", { name: "Finishes" }).selectOption("1.25");
  await expect(estimate).toHaveText("CAD $56,250 – $67,500");
  await page.getByRole("button", { name: "Prepare sample brief" }).click();
  const save = page.getByRole("link", { name: "Save sample brief" });
  await expect(save).toHaveAttribute("download", "TrueNorth-sample-brief.txt");
  expect(decodeURIComponent((await save.getAttribute("href"))!)).toContain(
    "Basement finishing\n500 sq ft · Premium"
  );
  await area.fill("0");
  await expect(save).toHaveCount(0);
  await expect(estimate).toHaveText("Check your area");
  for (const [code, message] of [
    ["M5", "six-character"],
    ["M5V 2T6", "Toronto is in"],
    ["V6B 1A1", "Outside"]
  ]) {
    await page.getByLabel("Check your project area").fill(code);
    await page.getByRole("button", { name: "Check availability" }).click();
    await expect(page.locator("#areas").getByRole("status")).toContainText(message);
  }
});

test("contractor headline keeps accessible text and respects reduced motion", async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/demo/contractor-pro");
  const title = page.getByRole("heading", { level: 1, name: "Built for real life." });
  const canvas = title.locator("canvas");
  await expect(canvas).toHaveAttribute("data-painted", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toBeHidden();
  await expect(title.getByText("Built for", { exact: true })).toHaveCSS("opacity", "1");
});

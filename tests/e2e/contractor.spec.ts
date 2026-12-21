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
  for (const [name, value] of [
    ["After", "0"],
    ["Before", "100"],
    ["Split", "50"]
  ]) {
    await page.getByRole("button", { name, exact: true }).click();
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
  await page.locator("#projects article").nth(2).getByRole("link").click();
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

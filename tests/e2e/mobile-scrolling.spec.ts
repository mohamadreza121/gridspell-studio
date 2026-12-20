import { expect, test } from "@playwright/test";

test("touch visitors can jump to all services without a carousel", async ({ page, hasTouch }) => {
  test.skip(!hasTouch);
  await page.goto("/services");
  const nav = page.getByRole("navigation", { name: "Service chapters" });
  await expect(nav.getByRole("link")).toHaveCount(6);
  expect(await nav.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await nav.getByRole("link", { name: /Web Applications/ }).click();
  const chapter = page.locator("#service-full-stack-apps");
  await expect(chapter).toBeInViewport();
  await expect(chapter).toHaveCSS("transform", "none");
});

test("touch screens and reduced motion get still Insight illustrations", async ({ page, hasTouch }) => {
  if (!hasTouch) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/insights");
  const illustrations = page.locator('main article img[src^="/images/insights/still/"]');
  await expect(illustrations).toHaveCount(6);
  for (const image of await illustrations.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
  await page.goto("/insights/template-website-vs-custom-website");
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator('main svg[viewBox="0 0 1440 180"]').first()).toHaveCSS("transform", "none");
  await expect(page.locator("main .fixed")).toHaveCount(0);
});

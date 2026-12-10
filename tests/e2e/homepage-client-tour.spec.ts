import { expect, test } from "@playwright/test";

test("homepage ordering guide shows the actual new request form and links to project intake", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const guide = page.getByRole("region", { name: "Send us your brief." });
  const screenshot = guide.getByRole("img", { name: /New project request form open/ });
  const phone = await page.evaluate(() => window.matchMedia("(max-width: 639px)").matches);
  await screenshot.scrollIntoViewIfNeeded();
  await expect.poll(async () =>
    screenshot.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0 ? image.currentSrc : "")
  ).toMatch(new RegExp(`/portal-tour/new-request-${phone ? "mobile" : "desktop"}\\.webp$`));
  await expect(guide.getByRole("link", { name: "Send your project brief" })).toHaveAttribute("href", "/start-project");
  await expect(guide.getByRole("link", { name: "Open a portal request" })).toHaveAttribute("href", "/portal/requests/new");
});

test("homepage project button keeps the brand gradient and limits magnetic hover to fine pointers", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const hero = page.getByRole("heading", { level: 1, name: /Websites that sell/i }).locator("..");
  const cta = hero.getByRole("link", { name: "Start a project", exact: true });
  const label = cta.locator(":scope > span");
  const readOffset = () => label.evaluate((node) => {
    const transform = getComputedStyle(node).transform;
    return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
  });
  await expect(cta).toBeVisible();
  const gradient = await cta.evaluate((node) => getComputedStyle(node).backgroundImage);
  expect(gradient).toMatch(/linear-gradient.*(124, 92, 255|#7c5cff).*?(41, 214, 255|#29d6ff)/i);

  const canHover = await page.evaluate(() => window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  if (canHover) {
    const width = (await cta.boundingBox())!.width;
    await cta.hover({ position: { x: width - 15, y: 23 } });
    await expect.poll(readOffset).toBeGreaterThan(2);

    await page.mouse.move(2, 2);
    await expect.poll(async () => Math.abs(await readOffset())).toBeLessThan(0.2);
  } else {
    await cta.dispatchEvent("pointermove", { pointerType: "touch", clientX: 10, clientY: 10 });
    await expect.poll(readOffset).toBe(0);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  if (canHover) {
    const width = (await cta.boundingBox())!.width;
    await cta.hover({ position: { x: width - 15, y: 23 } });
  }
  await expect.poll(readOffset).toBe(0);
  await expect(cta).toHaveAttribute("href", "/start-project");
});

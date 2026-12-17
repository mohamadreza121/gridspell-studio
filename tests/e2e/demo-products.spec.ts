import { expect, test, type Locator } from "@playwright/test";

const actions = [
  ["beauty-booking", "Request appointment"],
  ["creator-brand", "Join 18,000+ readers"],
  ["law-firm-classic", "Request a conversation"],
  ["contractor-pro", "Check availability"],
  ["fitness-coach", "Apply for coaching"]
] as const;

async function contrast(button: Locator) {
  return button.evaluate(async (el) => {
    const luminance = (color: string) => {
      const [r, g, b] = color.match(/[0-9.]+/g)!.map((value) => {
        const c = Number(value) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    await Promise.all(el.getAnimations().map((animation) => animation.finished));
    const style = getComputedStyle(el);
    const fg = luminance(style.color);
    const bg = luminance(style.backgroundColor);
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  });
}

for (const [slug, name] of actions) {
  test(slug + " action is legible and fits the form", async ({ page }) => {
    await page.goto("/demo/" + slug);
    const button = page.getByRole("button", { name, exact: true });
    await button.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    );
    await expect(button).toBeInViewport({ ratio: 0.99 });
    expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
    await button.focus();
    expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
    if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
      await button.hover();
      expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("the four Pulse Drip cans fit their cards and select the right flavor", async ({
  page
}) => {
  await page.goto("/demo/ecommerce-drop#flavors");
  const cards = page.locator("#flavors article");
  await expect(cards.locator("h3")).toHaveText([
    "Berry Voltage",
    "Citrus Surge",
    "Arctic Rush",
    "Mango Blaze"
  ]);
  for (const card of await cards.all()) {
    const name = await card.getByRole("heading").innerText();
    const can = card.getByRole("img", { name: "Pulse Drip " + name + " can" });
    await can.scrollIntoViewIfNeeded();
    await can.evaluate((img: HTMLImageElement) => img.decode());
    const product = (await can.boundingBox())!;
    const bounds = (await card.boundingBox())!;
    expect(product.y).toBeGreaterThan(bounds.y);
    expect(product.y + product.height).toBeLessThan(bounds.y + bounds.height);
    expect(product.x + product.width).toBeLessThan(bounds.x + bounds.width);
    const button = card.getByRole("button", { name: "Choose flavor" });
    expect(await contrast(button)).toBeGreaterThanOrEqual(4.5);
    for (const item of [card.getByRole("heading"), button]) {
      const box = (await item.boundingBox())!;
      expect(box.x + box.width).toBeLessThan(product.x);
    }
    await button.click();
    await expect(page.locator("#shop h3")).toHaveText(name);
  }
});

test("hero loads the matching can for every flavor", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/ecommerce-drop");
  const can = page.locator(".pulse-can-realistic-root canvas");
  await can.scrollIntoViewIfNeeded();
  const buttons = page.locator("button[aria-pressed]");
  await expect(buttons.first()).toHaveText(/01\s*Berry/);
  await expect(buttons.first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#shop h3")).toHaveText("Berry Voltage");
  await expect(can).toHaveAttribute("aria-label", /Berry Voltage/);
  const webGL = await can.evaluate((el: HTMLCanvasElement) => !!el.getContext("webgl"));
  for (const flavor of ["berry", "citrus", "arctic", "mango"]) {
    await page
      .locator("button[aria-pressed]")
      .filter({ hasText: new RegExp(flavor, "i") })
      .click();
    await expect(can).toHaveAttribute("aria-label", new RegExp(flavor, "i"));
    const poster = page
      .locator(`section:first-of-type img[src="/images/pulse-drip/${flavor}.webp"]`)
      .first();
    if (webGL) {
      await expect(can).toHaveAttribute("data-ready", flavor);
      await expect(can).toHaveCSS("opacity", "1");
      await expect(poster).toBeHidden();
    } else {
      await expect(poster).toBeVisible();
    }
  }
});

test("hero keeps the card artwork visible when the 3D wrap fails to load", async ({
  page
}) => {
  await page.route("**/pulse-drip/*-wrap.webp", (route) => route.abort());
  await page.goto("/demo/ecommerce-drop");
  const can = page.locator(".pulse-can-realistic-root canvas");
  await can.scrollIntoViewIfNeeded();
  await expect(can).toHaveCSS("opacity", "0");
  const poster = page
    .locator('section:first-of-type img[src="/images/pulse-drip/berry.webp"]')
    .first();
  await expect(poster).toBeVisible();
  await poster.evaluate((el: HTMLImageElement) => el.decode());
});

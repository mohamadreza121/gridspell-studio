import { expect, test } from "@playwright/test";
import { landingPageConcepts } from "../../src/config/landing-pages";

for (const { slug } of landingPageConcepts) {
  if (slug === "contractor-pro") continue; // TrueNorth has a separate inline wordmark.

  test(`${slug} uses its own logo, icon and share preview`, async ({ page }) => {
    await page.goto(`/demo/${slug}`, { waitUntil: "domcontentloaded" });
    const logos = page.locator('img[src^="/images/brands/"]');
    const header = logos.first();
    await expect(header).toBeInViewport();
    await expect(header).toHaveAttribute("alt", /\S/);
    await header.evaluate((img: HTMLImageElement) => img.decode());
    const src = await header.getAttribute("src");
    const footer = page.locator('footer img[src^="/images/brands/"]').last();
    await expect(footer).toBeVisible();
    expect((await footer.getAttribute("src"))?.split("#")[0]).toEqual(src);
    await expect(page.locator(`link[rel="icon"][href^="/demo/${slug}/icon"][type="image/svg+xml"]`)).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content", new RegExp(`/landing-page-screenshots/${slug}\\.jpg$`)
    );
  });
}

test("Veyrn exposes the complete title and selectable crew with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/demo/product-3d-launch");
  await expect(page.getByRole("heading", { name: "FIND THE LOST SKY." })).toBeVisible();
  expect(await page.locator("[data-letter]").evaluateAll((els) => els.map((el) => el.getAttribute("data-letter")).join(""))).toBe("VEYRN");
  for (const name of ["Oren", "Sela", "Vesper", "Pella", "Orineth"]) {
    await page.getByRole("tab", { name: new RegExp(name, "i") }).click();
    await page.getByRole("tabpanel").getByAltText(`${name} from Veyrn`).evaluate((img: HTMLImageElement) => img.decode());
  }
  await expect(page.getByRole("link", { name: "Build your own world" })).toHaveAttribute("href", /design=Veyrn/);
});

import { expect, test } from "@playwright/test";
import { landingPageConcepts } from "../../src/config/landing-pages";

test("all featured landing pages use their own screenshot, palette, and demo link", async ({ page }) => {
  await page.goto("/landing-pages");
  const hero = page.locator("main section[data-palette]");
  const cards = page.locator("#gallery article");
  await expect(cards).toHaveCount(12);
  const seen = new Set<string>();
  for (let i = 0; i < landingPageConcepts.length; i++) {
    const slug = await hero.getAttribute("data-palette");
    const card = page.locator(`#gallery article[data-palette="${slug}"]`);
    await expect(card).toHaveCount(1);
    const color = (el: Element) => getComputedStyle(el).getPropertyValue("--bloom");
    const bloom = await hero.evaluate(color);
    expect(bloom).toBeTruthy();
    expect(bloom).toBe(await card.evaluate(color));
    seen.add(bloom);
    await expect(hero.locator("img")).toHaveAttribute("src", `/landing-page-screenshots/${slug}.jpg`);
    await hero.locator("img").evaluate((img: HTMLImageElement) => img.decode());
    await expect(hero.getByRole("link", { name: "View demo" })).toHaveAttribute("href", `/demo/${slug}`);
    await hero.getByRole("button", { name: "Next preview" }).click();
  }
  expect(seen.size).toBe(12);
  await expect(hero).toHaveAttribute("data-palette", "event-launch");
  await hero.getByRole("button", { name: "Previous preview" }).click();
  await expect(hero).toHaveAttribute("data-palette", "ecommerce-drop");
  const jump = hero.getByRole("button", { name: "Show Sora" });
  if (await jump.isVisible()) {
    await jump.click();
    await expect(hero).toHaveAttribute("data-palette", "beauty-booking");
  }
});

test("gallery filtering, design finder and project brief stay connected", async ({ page }) => {
  await page.goto("/landing-pages");
  const gallery = page.locator("#gallery");
  await gallery.getByRole("button", { name: "Bold" }).click();
  await expect(gallery.locator("article")).toHaveCount(3);
  await gallery.getByLabel("Filter by industry").selectOption("Home services");
  await gallery.getByRole("button", { name: "Clear filters" }).click();
  await expect(gallery.locator("article")).toHaveCount(12);
  await gallery.getByRole("link", { name: "Find my design" }).click();
  const finder = page.locator("#finder");
  await finder.getByLabel("Business").selectOption("Event / campaign");
  await finder.getByLabel("Goal").selectOption("Register people");
  await finder.getByLabel("Style").selectOption("Bold");
  await expect(finder.locator("article")).toHaveAttribute("data-palette", "event-launch");
  await finder.getByRole("link", { name: "Use this design" }).click();
  await page.getByRole("link", { name: "Submit a brief as a guest" }).click();
  await expect(page.locator('select[name="projectType"]')).toHaveValue("Landing page");
  await expect(page.locator('input[name="addOns"]')).toHaveValue(/Event Launch/);
});

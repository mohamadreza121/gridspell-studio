import { expect, test } from "@playwright/test";

test("homepage service examples lead to a client-only tour of the actual portal", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const hero = page.getByRole("heading", { level: 1, name: /Built to stand out/i });
  await expect(hero).toBeVisible();
  await expect(page.getByRole("group", { name: "Explore GridSpell services" })).not.toBeInViewport();
  await hero.locator("..").getByText("Explore services", { exact: true }).click();

  const offerings = page.getByRole("group", { name: "Explore GridSpell services" });
  await expect(offerings.getByRole("button", { name: "Websites", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "View the case study" })).toHaveAttribute("href", "/work/desa-foam-insulation");

  await offerings.getByRole("button", { name: "Automation", exact: true }).click();
  await expect(page.getByText("Quote request workflow", { exact: true })).toBeVisible();
  await offerings.getByRole("button", { name: "Digital systems", exact: true }).click();
  await expect(page.getByText("Appointment booking app", { exact: true })).toBeVisible();
  await offerings.getByRole("button", { name: "Portals", exact: true }).click();
  await page.getByText("See the client portal", { exact: true }).filter({ visible: true }).click();

  const controls = page.getByRole("group", { name: "Client portal screens" });
  const screenshot = page.getByRole("figure", { name: /Your project. One workspace./ }).getByRole("img");
  const phone = await page.evaluate(() => window.matchMedia("(max-width: 639px)").matches);
  const views = [
    ["Home", "home", "See where things stand."],
    ["Projects", "projects", "Check your project’s progress."],
    ["To do", "to-do", "Find your next action."],
    ["Messages", "messages", "Pick up the conversation."]
  ] as const;

  for (const [label, file, heading] of views) {
    const button = controls.getByRole("button", { name: label, exact: true });
    await button.focus();
    await button.press("Enter");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect.poll(async () =>
      screenshot.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0 ? image.currentSrc : "")
    ).toMatch(new RegExp(`/portal-tour/${file}-${phone ? "mobile" : "desktop"}\\.webp$`));
  }

  await expect(page.getByText("Admin view", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign in to your portal" })).toHaveAttribute("href", "/portal");

  const enlarge = page.getByRole("button", { name: "Enlarge screenshot" });
  await enlarge.click();
  await expect(page.getByRole("dialog", { name: "Messages · GridSpell client portal" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(enlarge).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("homepage project button keeps the brand gradient and limits magnetic hover to fine pointers", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const hero = page.getByRole("heading", { level: 1, name: /Built to stand out/i }).locator("..");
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

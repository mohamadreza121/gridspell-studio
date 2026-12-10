import { expect, test } from "@playwright/test";

test("homepage service examples lead to a client-only tour of the actual portal", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const offerings = page.getByRole("group", { name: "Explore GridSpell services" });
  await expect(offerings.getByRole("button", { name: "Websites", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "View the case study" })).toHaveAttribute("href", "/work/desa-foam-insulation");

  await offerings.getByRole("button", { name: "Automation", exact: true }).click();
  await expect(page.getByText("Quote request workflow", { exact: true })).toBeVisible();
  await offerings.getByRole("button", { name: "Digital systems", exact: true }).click();
  await expect(page.getByText("Appointment booking app", { exact: true })).toBeVisible();
  await offerings.getByRole("button", { name: "Portals", exact: true }).click();
  await page.getByText("See the client portal", { exact: true }).click();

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

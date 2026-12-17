import { expect, test, type Page } from "@playwright/test";

async function watchBands(page: Page, motion: "reduce" | "no-preference") {
  await page.emulateMedia({ reducedMotion: motion });
  await page.goto("/work?scene=launch");
  await expect(page.locator('#lab [aria-label="Design preview"]')).toContainText(
    /nightshift/i
  );
  const bands = page.locator(".spell-transition");
  await expect(bands).toBeHidden();
  await bands.evaluate((el) => {
    new MutationObserver(() => {
      const phase = el.getAttribute("data-phase");
      if (phase)
        el.setAttribute(
          "data-saw-" + phase,
          el.hasAttribute("data-reverse") ? "back" : "forward"
        );
    }).observe(el, { attributes: true, attributeFilter: ["data-phase"] });
  });
  return bands;
}

test("GridSpell bands cover and reveal new routes, including history, without interrupting the Lab", async ({
  page
}) => {
  const bands = await watchBands(page, "no-preference");
  await expect(bands.locator("i")).toHaveCount(5);
  const lab = page.locator("#lab");
  await lab.getByRole("button", { name: "Type", exact: true }).click();
  await lab.getByRole("button", { name: "Decrease text size" }).click();
  await expect(page).toHaveURL(/sizes=/);
  await expect(bands).not.toHaveAttribute("data-saw-cover", "forward");
  await expect(bands).not.toHaveAttribute("data-saw-reveal", "forward");
  await lab.getByRole("link", { name: "Start project" }).click();
  await page.waitForURL("**/start-project?**");
  await expect(bands).toHaveAttribute("data-saw-cover", "forward");
  await expect(bands).toHaveAttribute("data-saw-reveal", "forward");
  await expect(bands).toBeHidden();
  await page.goBack();
  await expect(bands).toHaveAttribute("data-saw-reveal", "back");
  await expect(bands).toBeHidden();
  await expect(page).toHaveURL(/work\?.*sizes=/);
});

test("reduced motion skips GridSpell bands when navigating", async ({ page }) => {
  const bands = await watchBands(page, "reduce");
  await page.locator("#lab").getByRole("link", { name: "Start project" }).click();
  await page.waitForURL("**/start-project?**");
  await expect(bands).toBeHidden();
  await expect(bands).not.toHaveAttribute("data-saw-cover", "forward");
  await expect(bands).not.toHaveAttribute("data-saw-reveal", "forward");
});

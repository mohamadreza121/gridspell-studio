import { test, expect } from "@playwright/test";

test("the workspace tour uses the current portal screens and supports expanded navigation", async ({
  page
}) => {
  await page.goto("/process");
  const tour = page.locator("#client-workspace");
  const device = page.viewportSize()!.width < 640 ? "mobile" : "desktop";
  const image = tour.locator("button img");
  for (const id of [
    "welcome",
    "new-request",
    "home",
    "projects",
    "timeline",
    "to-do",
    "messages",
    "review"
  ]) {
    await expect
      .poll(() =>
        image.evaluate((img: HTMLImageElement) =>
          img.complete && img.naturalWidth ? img.currentSrc : ""
        )
      )
      .toContain("/portal-tour/" + id + "-" + device + ".webp");
    await tour.getByRole("button", { name: "Next screen" }).click();
  }
  const expand = tour.getByRole("button", { name: /Expand Your first visit/ });
  await expand.click();
  const dialog = page.getByRole("dialog", { name: "Expanded workspace tour" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByRole("heading")).toContainText("Approvals");
  await dialog.getByRole("button", { name: "Next screen" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(expand).toBeFocused();
  await tour.getByRole("button", { name: "Project timeline" }).click();
  await expect(tour.getByRole("heading")).toContainText("Project timeline");
  await expect(page.locator("#process-steps li")).toHaveCount(6);
  await expect(page.getByRole("link", { name: "Open your workspace" })).toHaveAttribute(
    "href",
    "/portal"
  );
});

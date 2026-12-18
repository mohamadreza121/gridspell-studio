import { expect, test } from "@playwright/test";

test("full-stack sections and the guest brief stay reachable through mobile navigation", async ({
  page
}) => {
  await page.setViewportSize({ width: 428, height: 892 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    Object.defineProperty(document, "startViewTransition", {
      value: () => {
        document.documentElement.dataset.snapshot = "attempted";
        throw new Error("Mobile navigation must not capture the document");
      }
    });
  });
  await page.goto("/services/full-stack-apps");

  const sections = page.locator("main > section");
  await expect(sections).toHaveCount(7);
  for (const section of await sections.all()) {
    const heading = section.locator("h1, h2").first();
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
    await expect(section).toHaveCSS("opacity", "1");
    await expect(section).toHaveCSS("animation-name", "none");
  }

  await sections.last().locator('a[href^="/start-project"]').click();
  await page.waitForURL("**/start-project?**");
  await expect(page.locator(".spell-transition")).toBeHidden();
  await expect(page.locator("html")).not.toHaveAttribute("data-snapshot");
  await expect(page.getByText("Required systems", { exact: true })).toBeVisible();
  const form = page.locator("#project-form");
  await expect(form).toBeVisible();
  await page.getByRole("link", { name: "Submit a brief as a guest" }).click();
  await expect(page.getByLabel("Your name")).toBeInViewport();
  await expect(page.locator(".project-brief-form")).toHaveCSS("clip-path", "none");
  const submit = page.getByRole("button", { name: "Submit project brief" });
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport();
  await page.locator("#project-route-title").scrollIntoViewIfNeeded();
  await expect(page.locator("#project-route-title")).toBeInViewport();
});

test("interrupted view transitions release the bands without an unhandled rejection", async ({
  page
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/services/full-stack-apps");
  await page.waitForLoadState("networkidle");
  const attempted = await page.evaluate(async () => {
    const root = document.documentElement;
    let snapshots = 0;
    Object.defineProperty(document, "startViewTransition", {
      value: (cover: () => void) => {
        snapshots++;
        cover();
        return {
          ready: Promise.reject(new DOMException("Document hidden", "InvalidStateError")),
          finished: Promise.resolve(),
          skipTransition() {}
        };
      }
    });
    const navigate = () =>
      window.dispatchEvent(
        new CustomEvent("gridspell:navigate", {
          detail: { href: "/start-project", type: "push" }
        })
      );
    navigate();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const clean =
      !root.hasAttribute("data-spell-cover") &&
      !document.querySelector(".spell-transition[data-phase]");
    navigate();
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    navigate();
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    return { snapshots, clean, coarse: matchMedia("(pointer: coarse)").matches };
  });
  expect(attempted.snapshots).toBe(attempted.coarse ? 0 : 2);
  if (!attempted.coarse) expect(attempted.clean).toBe(true);
  await expect(page.locator(".spell-transition")).not.toHaveAttribute("data-phase");
  expect(errors).toEqual([]);
});

test("a failed guest form download keeps the next section close and allows recovery", async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/start-project?package=launch");
  await page.waitForLoadState("networkidle");
  const form = page.locator("#project-form");
  expect(await form.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(200);
  await page.route("**/_next/static/chunks/**", (route) => route.abort());
  await form.scrollIntoViewIfNeeded();
  const reload = page.getByRole("button", { name: "Reload project form" });
  await expect(reload).toBeVisible();
  await page.unroute("**/_next/static/chunks/**");
  await reload.click();
  await expect(page.getByLabel("Selected package")).toHaveValue("launch");
  await expect(page).toHaveURL(/package=launch#project-form$/);
  await expect(form).toBeInViewport();
});

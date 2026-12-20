import { expect, test } from "@playwright/test";

import { dashboards } from "../../src/config/dashboards";
import { landingPageConcepts } from "../../src/config/landing-pages";
import { featuredProjects } from "../../src/config/work";

test("the homepage introduces the studio and presents its work in reading order", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    /Websites that sell\.\s*Tools that work\./
  );
  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Bring customers in.",
    "See what needs attention.",
    "Connect the workflow.",
    "After launch.",
    "Send us your brief."
  ]);
  await expect(main.getByText(/design anatomy|admin view/i)).toHaveCount(0);

  await main.getByRole("link", { name: "Explore what we build" }).click();
  await expect(page).toHaveURL(/#websites$/);
  const websites = main.getByRole("region", { name: "Bring customers in." });
  await expect(websites.getByRole("link", { name: "Explore DESA Foam Insulation" })).toHaveAttribute(
    "href",
    "/work/desa-foam-insulation"
  );
  await expect(
    websites.getByRole("link", { name: "Explore Network Engineering Portfolio" })
  ).toHaveAttribute("href", "/work/network-engineering-portfolio");
  await expect(websites.getByRole("link", { name: /Visit live website for/ })).toHaveCount(2);
  await expect(websites.getByRole("link", { name: /signal live/i })).toHaveAttribute(
    "href",
    "/demo/event-launch"
  );
  await expect(websites.getByRole("link", { name: /pulse drip/i })).toHaveAttribute(
    "href",
    "/demo/ecommerce-drop"
  );
  await expect(websites.getByRole("link", { name: "Explore landing page catalog" })).toHaveAttribute(
    "href",
    "/landing-pages"
  );
});

test("visitors can compare full previews and reveal the other designs with a keyboard", async ({
  page
}) => {
  await page.goto("/#websites");
  const showcase = page.getByRole("region", { name: "Website showcase" });
  const previews = showcase.getByRole("link", { name: /^Open .* demo/ });
  await expect(previews).toHaveCount(3);
  await expect(showcase.getByRole("navigation", { name: "Website showcase controls" })).toHaveCount(0);
  const toggle = showcase.locator("summary");
  await toggle.press("Enter");
  await expect(previews).toHaveCount(landingPageConcepts.length);
  const links = await showcase
    .locator('a[data-palette], a[href^="/work/"]')
    .evaluateAll((items) => items.map((item) => item.getAttribute("href")));
  expect(new Set(links)).toEqual(
    new Set([
      ...featuredProjects
        .filter(({ slug }) => slug !== "gridspell-studio")
        .map(({ slug }) => `/work/${slug}`),
      ...landingPageConcepts.map(({ demoHref }) => demoHref)
    ])
  );
  await expect(showcase.getByRole("link", { name: /casa ember/i })).toHaveAttribute(
    "href",
    "/demo/restaurant-local"
  );
  const images = showcase.locator("a[data-palette] img");
  const fits = await images.evaluateAll((items) =>
    items.every((item) => {
      const box = item.getBoundingClientRect();
      return (
        box.width > 0 &&
        box.left >= 0 &&
        box.right <= innerWidth &&
        Math.abs(box.width / box.height - 1.5) < 0.01
      );
    })
  );
  expect(fits).toBe(true);
  await toggle.press("Space");
  await expect(previews).toHaveCount(3);
});

test("scrolling moves the G around its hero position without pinning the gallery", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-scroll-driven="true"]')).toHaveCount(0);
  const mark = page.locator("svg:has(#home-mark-gradient)");
  const measure = () => mark.evaluate((element) => {
    const svg = element as SVGSVGElement;
    const center = new DOMPoint(500, 500).matrixTransform(svg.getScreenCTM()!);
    // The circular stroke extends 367 units from the center in the 1000-unit viewBox.
    const radius = svg.clientWidth * 0.367;
    // The entire backdrop scrolls away as the footer enters.
    const backdrop = svg.parentElement!.getBoundingClientRect();
    return {
      x: center.x - backdrop.left,
      y: center.y - backdrop.top,
      radius,
      transform: getComputedStyle(svg).transform
    };
  });
  const opening = await measure();
  const { width, height } = page.viewportSize()!;
  if (width < 640) {
    const title = await page.locator("#home-title").boundingBox();
    expect(Math.abs(opening.y - opening.radius - (title!.y + title!.height / 4))).toBeLessThan(4);
  } else {
    expect(opening.x / width).toBeCloseTo(0.52, 1);
    if (width >= 1024) {
      const diameter = Math.min(height * 0.95, width * 0.72);
      const margin = (height - diameter) / 2;
      expect(Math.abs(opening.y - opening.radius - margin)).toBeLessThan(2);
      expect(Math.abs(opening.y + opening.radius - (height - margin))).toBeLessThan(2);
    } else {
      expect(opening.y / height).toBeCloseTo(0.51, 2);
      expect(opening.radius * 2).toBeLessThan(height * 0.81);
    }
  }

  for (const section of ["#websites", "#dashboards", "#web-apps", "#monthly-services", "#start"]) {
    await page.locator(section).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect.poll(async () => (await measure()).transform).not.toBe(opening.transform);
    const current = await measure();
    expect(Math.abs(current.x - opening.x)).toBeLessThan(width * 0.04);
    expect(Math.abs(current.y - opening.y)).toBeLessThan(height * 0.04);
  }
  await page.locator("#dashboards").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const transition = page.locator("#dashboards > div > div").first();
  await expect(transition).toHaveCSS("animation-name", /lift-section-content$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(mark).toHaveCSS("animation-name", "none");
  await expect.poll(async () => (await measure()).transform).toBe(opening.transform);
  await expect(transition).toHaveCSS("animation-name", "none");
});

test("every dashboard links to its actual interactive demo", async ({ page }) => {
  await page.goto("/#dashboards");
  await expect(page.getByRole("link", { name: "Explore all dashboards" })).toHaveAttribute(
    "href",
    "/dashboards"
  );
  const examples = page.getByRole("group", { name: "Dashboard examples" });
  await expect(examples.getByRole("link")).toHaveCount(dashboards.length);
  for (const entry of dashboards) {
    const link = examples.getByRole("link", { name: `Try ${entry.name} — ${entry.title}` });
    await expect(link).toHaveAttribute("href", `/dashboards/${entry.slug}`);
    await expect(link.locator("img")).toHaveAttribute("src", `/images/dashboards/${entry.slug}.webp`);
    await expect(link).toHaveAttribute("data-palette", entry.slug);
    await link.focus();
    await link.press("Enter");
    const demo = page.getByRole("dialog", { name: `${entry.name} demo` });
    await expect(demo.locator("[data-design]")).toHaveAttribute("data-design", entry.slug);
    await expect(demo.getByRole("button", { name: "Close demo" })).toBeFocused();
    await expect(page).toHaveURL(/\/#dashboards$/);
    expect(await demo.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    if (entry.slug === "sales") {
      const period = demo.getByRole("button", { name: "6 months" });
      await period.click();
      await expect(period).toHaveAttribute("aria-pressed", "true");
      await demo.getByRole("button", { name: "Reset demo" }).click();
      await expect(period).toHaveAttribute("aria-pressed", "false");
      await page.keyboard.press("Escape");
    } else {
      await demo.getByRole("button", { name: "Close demo" }).click();
    }
    await expect(demo).toHaveCount(0);
    await expect(link).toBeFocused();
  }
});

test("the booking example carries the selected time through to confirmation", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const demo = page.getByRole("region", { name: "Connect the workflow." });
  await demo.getByRole("button", { name: "2:00 p.m." }).click();
  await demo.getByRole("button", { name: "Preview booking" }).click();
  await expect(demo.getByRole("status")).toHaveText("2:00 p.m. reserved in the demo calendar");
  await expect(demo.getByText("Email preview · Your 2:00 p.m. appointment is confirmed.")).toBeVisible();
  await demo.getByRole("button", { name: "Try another time" }).click();
  await expect(demo.getByRole("button", { name: "9:00 a.m." })).toBeEnabled();
});

test.describe("homepage without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the service story and project link render before hydration", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await main.locator("#websites summary").click();
    await expect(main.locator("#websites details a").first()).toBeVisible();
    await expect(main.locator("#dashboards a[data-palette]")).toHaveCount(dashboards.length);
    await expect(main.getByRole("heading", { name: "Send us your brief." })).toBeVisible();
    await expect(main.getByRole("link", { name: "Start a project", exact: true })).toHaveAttribute(
      "href",
      "/start-project"
    );
  });
});

for (const slug of ["network-engineering-portfolio", "desa-foam-insulation"]) {
  test(`live website previews on /work/${slug}`, async ({ page }) => {
    const project = featuredProjects.find((item) => item.slug === slug)!;
    await page.goto(`/work/${slug}`);
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(main.getByRole("link", { name: /Visit live website/ })).toHaveAttribute(
      "href",
      project.liveUrl!
    );
    await expect(page).not.toHaveTitle(/case stud/i);
    await expect(main.locator("video")).toHaveCount(0);
    const viewer = main.getByRole("group", { name: "Preview screen size" });
    for (const [name, suffix] of [
      ["Desktop", ""],
      ["Tablet", "-tablet"],
      ["Phone", "-mobile-v2"]
    ]) {
      await viewer.locator("label").filter({ hasText: name }).click();
      const frame = viewer.locator(`[data-device="${name}"]`);
      await expect(viewer.getByRole("radio", { name })).toBeChecked();
      await expect(viewer.locator("[data-device]:visible")).toHaveCount(1);
      const image = frame.getByRole("img");
      await expect(image).toHaveAttribute("src", `/images/work/selected-work/${slug}${suffix}.jpg`);
      await image.evaluate((el: HTMLImageElement) => el.decode());
      const aspectError = await image.evaluate((el: HTMLImageElement) =>
        Math.abs(el.clientHeight - (el.clientWidth * el.naturalHeight) / el.naturalWidth)
      );
      expect(aspectError).toBeLessThan(2);
    }
    await viewer.getByRole("radio", { name: "Phone" }).press("ArrowLeft");
    await expect(viewer.getByRole("radio", { name: "Tablet" })).toBeChecked();
    await expect(viewer.locator('[data-device="Tablet"]')).toBeVisible();
    const tour = main.getByRole("region", { name: "Inside the website" });
    await expect(tour.getByRole("img")).toHaveCount(2);
  });
}

test("the work index shows each phone capture in a titanium frame without a panel", async ({ page }) => {
  const width = page.viewportSize()!.width;
  test.skip(width >= 768, "Phone layout");
  await page.goto("/work");

  for (const project of featuredProjects) {
    const link = page.getByRole("link", { name: `Explore ${project.title}`, exact: true });
    await link.scrollIntoViewIfNeeded();
    await expect(link).toHaveAttribute("href", `/work/${project.slug}`);
    const frame = link.locator('[data-device="Phone"]');
    await expect(frame).toBeVisible();
    await expect(frame).toHaveCSS("background-image", "none");
    await expect(frame).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    const variant = width < 375 ? "small-phone" : "mobile";
    const version = project.slug === "landing-page-gallery" ? "v4" : "v2";
    const capture = await frame.locator("img").evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return new URL(image.currentSrc).pathname;
    });
    expect(capture).toBe(`/images/work/selected-work/${project.slug}-${variant}-${version}.jpg`);
  }
});

test("hero links show three project screenshots without covering the headline or actions", async ({ page }) => {
  await page.goto("/");
  const stack = page.getByRole("group", { name: "Featured projects" });
  const links = stack.getByRole("link");
  await expect(links).toHaveCount(3);
  const destinations = ["/work/desa-foam-insulation", "/demo/event-launch", "/dashboards/sales"];
  for (const [index, href] of destinations.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute("href", href);
    await link.getByRole("img").evaluate((image: HTMLImageElement) => image.decode());
    await expect(link).toBeInViewport();
  }
  const clear = await stack.evaluate((group) => {
    const copy = group.previousElementSibling!;
    const elements = copy.querySelectorAll("h1, p, a");
    return Array.from(group.children).every((card) => {
      const rect = card.getBoundingClientRect();
      return Array.from(elements).every((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return Array.from(range.getClientRects()).every((line) =>
          line.right <= rect.left || line.bottom <= rect.top || line.top >= rect.bottom
        );
      });
    });
  });
  expect(clear).toBe(true);
});

test("gallery hero features the Morrow real estate demo in the raised stack", async ({ page }) => {
  await page.goto("/work/landing-page-gallery");
  const stack = page.locator("[data-gallery-stack]");
  await expect(stack).toHaveCSS("top", "-8px");
  await expect(stack.getByRole("link")).toHaveCount(3);
  const realty = stack.getByRole("link", { name: /Luxury Real Estate/ });
  await expect(realty).toHaveAttribute("href", "/demo/luxury-real-estate");
  await expect(realty.getByRole("img")).toHaveAttribute("src", "/landing-page-screenshots/luxury-real-estate.jpg");
  await realty.scrollIntoViewIfNeeded();
  await realty.getByRole("img").evaluate((image: HTMLImageElement) => image.decode());
});

test("monthly planner shows all six rates and carries every selection into a brief", async ({ page }) => {
  await page.goto("/");
  const plan = page.getByRole("group", { name: "Monthly service planner" });
  await expect(plan.getByRole("status")).toContainText("CAD $65/mo");
  await plan.getByRole("button", { name: /Website maintenance/ }).click();
  await expect(plan.getByRole("link")).toHaveCount(0);
  for (const [service, rate] of [
    ["Website maintenance", 65], ["Local SEO management", 195], ["Website content updates", 125],
    ["Google Ads management", 245], ["Analytics and reporting", 95], ["Dashboard and application support", 195]
  ] as const) {
    const button = plan.getByRole("button", { name: new RegExp(service) });
    await expect(button).toContainText(`$${rate}/mo`);
    await button.click();
  }
  await expect(plan.getByRole("status")).toContainText("CAD $920/mo");
  await expect(plan.getByRole("listitem")).toHaveCount(6);
  const link = await plan.getByRole("link", { name: "Request this plan" }).getAttribute("href");
  expect(new URL(link!, page.url()).searchParams.get("monthly")).toBe("maintenance,local-seo,content,ads,analytics,support");
});

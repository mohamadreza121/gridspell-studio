import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const baseUrl = (process.env.GALLERY_BASE_URL ?? "https://gridspellstudio.com").replace(/\/$/, "");
const outputDir = path.join(process.cwd(), "public", "landing-page-screenshots");
const slugs = [
  "contractor-pro",
  "saas-modern",
  "restaurant-local",
  "product-3d-launch",
  "luxury-real-estate",
  "dental-trust",
  "fitness-coach",
  "law-firm-classic",
  "beauty-booking",
  "creator-brand",
  "ecommerce-drop",
  "event-launch"
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
  reducedMotion: "reduce"
});

// Omit only the outer marketing navigation. Each demo has its own header inside main.
const captureStyle = `
  body > header, body > .tiny-phone-nav, nextjs-portal { display: none !important; }
  body .demo-page-shell > main > section:first-child,
  [data-contractor-cover],
  .restaurant-menu-demo > div:has(> .restaurant-menu-shell) { padding-top: 18px !important; }
  .demo-page-shell video[poster] { display: block !important; }
`;

try {
  for (const slug of slugs) {
    const page = await context.newPage();
    const url = `${baseUrl}/demo/${slug}`;
    console.log(`Capturing ${url}`);
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120_000 });
    if (!response?.ok()) throw new Error(`Failed to load ${url}`);
    await page.locator("main").first().waitFor();
    await page.addStyleTag({ content: captureStyle });
    if (slug === "product-3d-launch") {
      // The portraits live inside SVG letters, outside the HTML image decode loop.
      await page.locator('#veyrn-experience [data-assembled="true"]').waitFor();
      await page.locator("[data-letter] image").evaluateAll(async (portraits) => {
        if (portraits.length !== 5) throw new Error("Incomplete Veyrn title");
        await Promise.all(portraits.map((portrait) => {
          const image = new Image();
          image.src = portrait.getAttribute("href");
          return image.decode();
        }));
      });
    }
    await page.evaluate(async () => {
      window.scrollTo({ top: 0, behavior: "instant" });
      await document.fonts.ready;
      const visible = (element) => {
        const { top, height, width } = element.getBoundingClientRect();
        return height && width && top < innerHeight;
      };
      // Use the demo's own poster for a consistent frame even when autoplay is disabled.
      for (const video of document.querySelectorAll("main video[poster]")) {
        if (!visible(video)) continue;
        const poster = new Image();
        poster.src = video.poster;
        await poster.decode();
        video.replaceChildren();
        video.removeAttribute("src");
        video.load();
      }
      await Promise.all([...document.querySelectorAll("main img")].filter(visible).map(img => img.decode()));
    });
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: path.join(outputDir, `${slug}.jpg`),
      type: "jpeg",
      quality: 86,
      fullPage: false,
      animations: "disabled"
    });
    await page.close();
  }
} finally {
  await browser.close();
}

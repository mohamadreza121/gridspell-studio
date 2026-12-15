import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const outputDir = path.resolve("public/images/work/selected-work");
const url = new URL("/work/landing-page-gallery", process.env.PLAYWRIGHT_BASE_URL || "https://gridspellstudio.com");
const devices = [
  { id: "tablet", width: 1024, height: 768 },
  { id: "mobile", width: 430, height: 932 },
  { id: "small-phone", width: 360, height: 800 }
];

await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH });

try {
  for (const { id, width, height } of devices) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      colorScheme: "dark",
      reducedMotion: "reduce"
    });
    await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: 120_000 });

    // Isolate the real hero artwork so the phone doesn't repeat the site navigation.
    const stack = page.locator("[data-gallery-stack]");
    if (!process.env.PLAYWRIGHT_BASE_URL && !(await stack.count())) {
      console.warn("Keeping the checked-in previews until the new gallery is deployed.");
      break;
    }
    await stack.locator('a[href="/demo/luxury-real-estate"]').waitFor();
    await stack.scrollIntoViewIfNeeded();
    await stack.evaluate(async (element) => {
      const images = Array.from(element.querySelectorAll("img"));
      if (images.length !== 3 || getComputedStyle(element).position !== "relative") {
        throw new Error("Expected the styled three-design gallery stack");
      }
      await document.fonts.ready;
      await Promise.all(images.map((image) => image.decode()));
    });
    // Leave clearance for the camera and home bar on phones.
    await page.addStyleTag({ content: `
      body { background: #07080c !important; }
      body * { visibility: hidden !important; }
      [data-gallery-stack], [data-gallery-stack] * { visibility: visible !important; }
      [data-gallery-stack] {
        position: fixed !important;
        inset: 12% 5% 10%;
        min-height: 0 !important;
      }
      [data-gallery-stack] > a { width: 89%; }
      [data-gallery-stack] > a:first-of-type { top: 34%; }
      [data-gallery-stack] > a:last-of-type { left: 8%; }
      @media (min-width: 768px) {
        [data-gallery-stack] { inset: 9% 8%; }
        [data-gallery-stack] > a { width: 64%; }
        [data-gallery-stack] > a:first-of-type { top: 14%; }
        [data-gallery-stack] > a:last-of-type { left: 20%; }
      }
    ` });
    await page.screenshot({
      path: path.join(outputDir, `landing-page-gallery-${id}${id === "tablet" ? "" : "-v4"}.jpg`),
      type: "jpeg",
      quality: 90,
      animations: "disabled"
    });
    await page.close();
  }
} finally {
  await browser.close();
}

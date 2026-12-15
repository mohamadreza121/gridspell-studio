import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const outputDir = path.join(
  process.cwd(),
  "public",
  "images",
  "work",
  "selected-work"
);

const studio = process.env.PLAYWRIGHT_BASE_URL || "https://gridspellstudio.com";
const projects = [
  {
    slug: "landing-page-gallery",
    url: new URL("/work/landing-page-gallery", studio).href,
    gallery: true
  },
  {
    slug: "desa-foam-insulation",
    url: "https://desafoaminsulation.com/"
  },
  {
    slug: "network-engineering-portfolio",
    url: "https://portfolio-demo1-psi.vercel.app/",
    portfolio: true
  },
  {
    slug: "gridspell-studio",
    url: new URL("/", studio).href,
    desktopFileName: "gridspell-studio-v4.jpg",
    waitForGridspellHero: true
  }
];

const devices = [
  {
    id: "desktop",
    width: 1600,
    height: 900,
    suffix: "",
    deviceScaleFactor: 1
  },
  {
    id: "tablet",
    width: 1024,
    height: 768,
    suffix: "-tablet",
    deviceScaleFactor: 1
  },
  {
    id: "mobile",
    width: 430,
    height: 932,
    suffix: "-mobile-v2",
    deviceScaleFactor: 1
  },
  {
    id: "small-phone",
    width: 360,
    height: 800,
    suffix: "-small-phone-v2",
    deviceScaleFactor: 1
  }
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH });

async function preparePortfolio(page) {
  // The console sits over an already rendered homepage. Wait for the
  // console to close and the animated heading to finish decoding.
  await page.addStyleTag({ content: ".target-cursor-wrapper { visibility: hidden !important; }" });
  await page.locator("h1").first().waitFor();
  await page.getByRole("button", { name: "Skip intro" }).waitFor({ state: "hidden" });
  await page.waitForFunction(() =>
    document.querySelector("h1")?.innerText.replace(/\s/g, "") === "MohammadrezaHeidarpoor"
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
}

async function capturePortfolioSections(page, project, options) {
  for (const section of ["About", "Projects"]) {
    await page.locator("nav").first().getByRole("button", { name: section, exact: true }).click();
    await page.mouse.move(0, 0);
    const panel = page.locator(`#${section.toLowerCase()}`);
    await panel.waitFor({ state: "visible" });
    if (section === "About") {
      await panel.locator('img[src*="portrait"]').first().evaluate((img) => img.decode());
    } else {
      await panel.getByText("Enter the lab", { exact: true }).first().waitFor();
    }
    // Allow the portrait reveal and rack animation to settle.
    await page.waitForTimeout(3500);
    await page.screenshot({
      ...options,
      path: path.join(outputDir, `${project.slug}-${section.toLowerCase()}.jpg`)
    });
  }
}

async function freezePage(page) {
  await page.addStyleTag({
    content: `
      html { scroll-behavior: auto !important; }
      *, *::before, *::after {
        animation-duration: 0s !important;
        animation-delay: 0s !important;
        transition-duration: 0s !important;
        caret-color: transparent !important;
      }
    `
  });

  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll("video").forEach((video) => {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // Some remote videos are not seekable immediately.
      }
    });
    document.getAnimations().forEach((animation) => animation.pause());
  });

  await page.waitForTimeout(900);
}

for (const project of projects) {
  const internal = project.gallery || project.waitForGridspellHero;
  if (process.argv.includes("--studio-only") && !internal) continue;
  for (const device of devices) {
    // The dedicated gallery script frames the artwork at narrower widths.
    if (project.gallery && device.id !== "desktop") continue;
    const viewport = project.gallery ? { width: 1920, height: 1080 } : { width: device.width, height: device.height };
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: internal && device.id !== "desktop" ? 2 : device.deviceScaleFactor,
      colorScheme: "dark",
      reducedMotion: "no-preference",
      isMobile: device.id === "mobile" || device.id === "small-phone",
      hasTouch: device.id !== "desktop"
    });

    const page = await context.newPage();
    console.log(`Capturing ${project.slug} at ${viewport.width}x${viewport.height}`);

    await page.goto(project.url, {
      waitUntil: "domcontentloaded",
      timeout: 120_000
    });

    try {
      await page.waitForLoadState("networkidle", { timeout: 15_000 });
    } catch {
      // Some production sites keep analytics or media requests open.
    }

    if (internal) {
      const art = page.locator(project.gallery ? "[data-gallery-stack]" : '[aria-label="Featured projects"]');
      // A main-branch capture can start while the previous production build is live.
      if (!process.env.PLAYWRIGHT_BASE_URL && !(await art.count())) {
        console.warn(`Keeping the checked-in ${project.slug} previews until the new hero is deployed.`);
        await context.close();
        break;
      }
      await art.waitFor();
      await art.evaluate(async (element) => {
        const images = Array.from(element.querySelectorAll("img"));
        if (images.length !== 3) throw new Error("Incomplete hero artwork");
        await document.fonts.ready;
        await Promise.all(images.map((image) => image.decode()));
      });
      if (project.gallery) {
        // Frame the complete headline and the three cards below the fixed site header.
        await page.addStyleTag({ content: `
          body * { visibility: hidden !important; }
          main, main * { visibility: visible !important; }
          [data-gallery-stack] * { transition: none !important; }
        ` });
        await art.evaluate((element) => {
          element.parentElement.scrollIntoView({ block: "center", behavior: "instant" });
          window.scrollBy({ top: -10, behavior: "instant" });
        });
        await art.locator('a[href="/demo/luxury-real-estate"]').hover({ position: { x: 100, y: 55 } });
      } else if (device.id === "mobile" || device.id === "small-phone") {
        await page.addStyleTag({ content: 'section[aria-labelledby="home-title"] { min-height: 100svh; }' });
      }
    } else if (project.portfolio) {
      await preparePortfolio(page);
    } else {
      await page.waitForTimeout(6000);
      await freezePage(page);
    }

    const outputName =
      device.id === "desktop" && project.desktopFileName
        ? project.desktopFileName
        : `${project.slug}${device.suffix}.jpg`;

    const screenshotOptions = {
      path: path.join(outputDir, outputName),
      type: "jpeg",
      quality: 88,
      animations: "disabled"
    };

    await page.screenshot(screenshotOptions);
    if (project.portfolio && device.id === "desktop") {
      await capturePortfolioSections(page, project, screenshotOptions);
    }
    await context.close();
  }
}

await browser.close();
console.log(
  `Saved selected-work screenshots to ${outputDir}`
);

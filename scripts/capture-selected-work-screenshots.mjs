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

const projects = [
  {
    slug: "landing-page-gallery",
    url: "https://gridspellstudio.com/work/landing-page-gallery"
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
    url: "https://gridspellstudio.com/",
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

const browser = await chromium.launch({ headless: true });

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
  for (const device of devices) {
    const context = await browser.newContext({
      viewport: { width: device.width, height: device.height },
      deviceScaleFactor: device.deviceScaleFactor,
      colorScheme: "dark",
      reducedMotion: "no-preference",
      isMobile: device.id === "mobile" || device.id === "small-phone",
      hasTouch: device.id !== "desktop"
    });

    const page = await context.newPage();
    console.log(`Capturing ${project.slug} at ${device.width}x${device.height}`);

    await page.goto(project.url, {
      waitUntil: "domcontentloaded",
      timeout: 120_000
    });

    try {
      await page.waitForLoadState("networkidle", { timeout: 15_000 });
    } catch {
      // Some production sites keep analytics or media requests open.
    }

    if (project.portfolio) {
      await preparePortfolio(page);
    } else {
      if (project.waitForGridspellHero && device.id === "desktop") {
        await page.locator("#home-title").waitFor({ state: "visible" });
      }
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

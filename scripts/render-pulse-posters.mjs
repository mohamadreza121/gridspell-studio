import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import sharp from "sharp";
import { pulseFlavors } from "../src/components/landing-pages/PulseFlavorData.ts";

// Render the same shader as the live model at twice the card resolution.
export async function renderPosters() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
  });
  try {
    const page = await browser.newPage();
    const renderer = await readFile(
      "src/components/landing-pages/pulse-renderer.ts",
      "utf8"
    );
    const source =
      "data:text/javascript;base64," +
      Buffer.from(stripTypeScriptTypes(renderer)).toString("base64");
    const image = async (name) =>
      "data:image/webp;base64," +
      (await readFile("public/images/pulse-drip/" + name + ".webp", "base64"));
    const lid = await image("lid");
    for (const { key, number } of pulseFlavors) {
      const png = await page.evaluate(
        async ({ source, wrap, lid, number }) => {
          const { createCan } = await import(source);
          const canvas = document.createElement("canvas");
          canvas.width = 960;
          canvas.height = 2304;
          const gl = canvas.getContext("webgl", { antialias: true, alpha: true });
          if (!gl) throw new Error("Card generation requires WebGL");
          const can = createCan(gl, false);
          const load = async (src) => {
            const img = new Image();
            img.src = src;
            await img.decode();
            return img;
          };
          can.apply(await load(wrap), await load(lid), Number(number));
          can.resize(canvas.width, canvas.height, 0.394);
          can.draw(0, 0, 0, true);
          const result = canvas.toDataURL();
          can.dispose();
          return result;
        },
        { source, wrap: await image(key + "-wrap"), lid, number }
      );
      await sharp(Buffer.from(png.split(",")[1], "base64"))
        .resize(440, 1100, { fit: "contain", background: "#0000" })
        .webp({ quality: 94 })
        .toFile("public/images/pulse-drip/" + key + ".webp");
    }
  } finally {
    await browser.close();
  }
}

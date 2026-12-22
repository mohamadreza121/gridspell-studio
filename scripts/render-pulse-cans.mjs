// Offline artwork export. Run with Node 24, Playwright Chromium, sharp and DejaVu Sans Bold installed.
import sharp from "sharp";
import { pulseFlavors } from "../src/components/landing-pages/PulseFlavorData.ts";
import { renderLid } from "./pulse-materials.mjs";
import { renderPosters } from "./render-pulse-posters.mjs";

await renderLid();
const height = 2250;
const layer = (body, w, h) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${body}</svg>`
  );
const svgText = (s, y, sz, extra = "") =>
  `<text x="0" y="${y}" ${extra} font-size="${sz}" font-weight="bold" text-anchor="middle" font-family="DejaVu Sans">${s}</text>`;
const tx = 1500;
for (const f of pulseFlavors) {
  const label = await sharp(
    layer(
      `
<defs>
<linearGradient id="color" x1="0" y1="0" x2=".45" y2="1">
<stop stop-color="${f.secondary}"/><stop offset=".39" stop-color="${f.base}"/><stop offset=".8" stop-color="${f.base}"/><stop offset="1" stop-color="${f.secondary}"/>
</linearGradient>
<linearGradient id="band" x1="0" y1=".2" x2=".95" y2=".6"><stop stop-color="${f.accent}"/><stop offset="1" stop-color="#090916"/></linearGradient>
</defs>
<rect width="100%" height="100%" fill="url(#color)"/>
<g transform="translate(750)" fill="${f.ink}">
<path d="M-750 0 H-566 L-120 345 L-750 170 Z M-196 0 H750 V626 Z M-750 1540 L225 2250 H-750 Z M410 2250 H750 V1830 Z" fill="url(#band)"/>
<path d="M-750 1195 L90 1925 L-750 1420 Z M750 1050 L50 228 L750 733 Z" fill="${f.secondary}"/>
<path d="M-750 1560 L-130 2150 L-750 1780 Z M750 480 L210 123 L750 325 Z" fill="${f.base}"/>
<path d="M-750 1610 L-360 1930 L-750 1830 Z M750 338 L435 188 L750 273 Z" fill="#fff" opacity=".45"/>
<g transform="translate(-5 334) scale(2.12) translate(-49 -50)" fill="${f.ink === "#ffffff" ? "#fff" : "#000"}">
<path d="M13 59C18 39 46 17 60 1C58 26 84 36 86 55H69L64 46L55 58L48 27L34 59ZM12 66H39L46 49L52 78L64 60L67 63H86C83 108 13 112 12 66Z"/>
</g>
<g transform="translate(0 721) skewX(-7) scale(.90 1.23)" stroke="${f.ink}" stroke-width="10" stroke-linejoin="round">
${svgText("PULSE", 0, 254, 'letter-spacing="-12"')}
</g>
<g transform="translate(-17 1043) skewX(-7) scale(.98 1.23)" stroke="${f.ink}" stroke-width="12" stroke-linejoin="round">
${svgText("DRIP", 0, 305, 'letter-spacing="-16"')}
</g>
<rect x="-347" y="1106" height="110" width="694" rx="55" fill="${f.ink}"/>
${svgText(f.name.toUpperCase(), 1180, 54, `fill="${f.ink === "#ffffff" ? f.accent : f.secondary}" letter-spacing="1"`)}
${svgText("CLEAN ENERGY", 1314, 36, 'letter-spacing="5"')}
${svgText("ZERO SUGAR", 1367, 36, 'letter-spacing="5"')}
<circle cy="1584" r="124" fill="none" stroke="${f.ink}" stroke-width="7"/>
${svgText("180", 1602, 100, 'letter-spacing="-6"')}
${svgText("MG CAFFEINE", 1647, 23)}
${svgText("FUEL THE MOMENT.", 1820, 33, 'letter-spacing="1"')}
${svgText("12 FL OZ / 355 ML", 1910, 28)}
</g>`,
      tx,
      height
    )
  )
    .removeAlpha()
    .raw()
    .toBuffer();
  await renderWrap(f, label);
}
await renderPosters();

// Use the exact front print for the spinning model, before applying studio lighting.
// The texture seam runs down the right side, halfway between the two labels.
async function renderWrap(f, front) {
  const circumference = 2816; // 2π × 448, rounded to a multiple of four
  const quarter = circumference / 4;
  const ink = f.ink;
  const paper = ink === "#ffffff" ? "#190930" : "#fffcf3";
  const lines = (text, y) =>
    text.map((line, i) => `<text y="${y + i * 31}">${line}</text>`).join("");
  const facts = [
    ["Serving size", "1 can (355 mL)"],
    ["Calories", "15"],
    ["Total carbohydrate", "3 g"],
    ["Total sugar", "0 g"],
    ["Vitamin B6", "2 mg  /  118%"],
    ["Vitamin B12", "6 mcg  /  250%"],
    ["Caffeine", "180 mg"],
    ["Electrolyte blend", "220 mg"]
  ];
  const rows = facts
    .map(
      ([item, value], i) =>
        `<g transform="translate(0 ${565 + i * 42})"><text>${item}</text><text x="690" text-anchor="end">${value}</text><path d="M0 12H690" stroke="${ink}" opacity=".27"/></g>`
    )
    .join("");
  let bars = "",
    pos = 0;
  for (const n of "31214123111241231412213241213114213112133211213214113") {
    if (pos >= 330) break;
    bars += `<rect x="${pos}" width="${Number(n) * 2}" height="128"/>`;
    pos += Number(n) * 2 + 3;
  }
  const back = `<g transform="translate(${quarter - 345})" font-family="DejaVu Sans" font-weight="bold" font-size="23" fill="${ink}">
    <rect x="-46" y="203" width="782" height="1810" rx="42" fill="${paper}" stroke="${ink}" stroke-width="4"/>
    <text y="338" font-size="84" letter-spacing="-5" transform="skewX(-7) translate(38)">PULSE DRIP</text>
    <text x="686" y="333" text-anchor="end" font-size="62">/${f.number}</text>
    <text y="396" font-size="29" letter-spacing="1">${f.name.toUpperCase()} · CLEAN ENERGY</text>
    <path d="M0 434H690 M0 904H690 M0 1575H690 M0 1890H690" stroke="${ink}" stroke-width="6"/>
    <text y="508" font-size="43">SUPPLEMENT FACTS</text>
    ${rows}
    <text y="971" font-size="30">INGREDIENTS</text>
    ${lines(["Carbonated water, natural flavors, citric acid,", "potassium citrate, magnesium lactate, caffeine,", "L-theanine, vitamins B6 and B12, sucralose."], 1017)}
    <text y="1139">Contains 180 mg caffeine per can.</text>
    <text y="1214" font-size="30">CAUTION</text>
    ${lines(["Not recommended for children, people who are", "pregnant or nursing, or anyone sensitive to", "caffeine. Do not mix with alcohol.", "Consume responsibly."], 1260)}
    <text y="1437" font-size="30">BEST SERVED ICE COLD</text>
    ${lines(["Crafted for long sessions and louder moments.", "pulsedrip.com  /  @pulsedripenergy"], 1483)}
    <text y="1640" font-size="29">♻  PLEASE RECYCLE</text>
    <g transform="translate(0 1670)">${bars}</g>
    <text y="1839" letter-spacing="5">0 12345 67890 1</text>
    <g text-anchor="end" transform="translate(690)" font-size="21">
    <text y="1640" font-size="26">12 FL OZ / 355 ML</text>
    ${lines(["DISTRIBUTED BY", "PULSE DRIP LABS", "TORONTO, CANADA", "LOT PD-2401"], 1710)}</g>
    <text x="345" y="1957" text-anchor="middle" font-size="20">DEMO PRODUCT CONCEPT — NOT FOR RESALE</text>
  </g>`;

  const overlay = layer(back, circumference, height);
  // Reflect the diagonal strokes into the back, then shift the seam off the artwork.
  const strip = await sharp(front, { raw: { width: tx, height, channels: 3 } })
    .extract({ left: tx / 2 - quarter, top: 0, width: 2 * quarter, height })
    .extend({ left: 2 * quarter, right: 0, top: 0, bottom: 0, extendWith: "mirror" })
    .composite([{ input: overlay }])
    .png()
    .toBuffer();
  await sharp(strip)
    .resize(2048, 2048, { fit: "fill" })
    .webp({ quality: 90, smartSubsample: true })
    .toFile("public/images/pulse-drip/" + f.key + "-wrap.webp");
}

// Offline artwork export. Run with Node 24, sharp and DejaVu Sans Bold installed.
import sharp from "sharp";
import { pulseFlavors } from "../src/components/landing-pages/PulseFlavorData.ts";
const width = 900,
  height = 2250,
  R = 448,
  cx = width / 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const gauss = (x) => Math.exp(-x * x);
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const layer = (body, w = width, h = height) =>
  Buffer.from(
    `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${body}</svg>`
  );
const svgText = (s, y, sz, extra = "") =>
  `<text x="0" y="${y}" ${extra} font-size="${sz}" font-weight="bold" text-anchor="middle" font-family="DejaVu Sans">${s}</text>`;
const tx = 1500;
for (const f of pulseFlavors) {
  let seed = 410733;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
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
<g transform="translate(-5 334) skewX(-9) scale(1.3)">
<rect x="-53" y="-53" width="106" height="106" fill="none" stroke="${f.ink}" stroke-width="8" transform="rotate(45)"/>
<path d="M-8 -44H22L1 -7H26L-23 46L-8 8H-31Z"/>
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
  const rgba = Buffer.alloc(width * height * 4);
  const profile = (y) =>
    0.856 + 0.144 * smooth((y - 84) / 143) - 0.132 * smooth((y - 2108) / 75);
  for (let y = 28; y < 2249; y++) {
    for (let x = 1; x < width; x++) {
      const u = (x - cx) / R;
      let v = y - 55 * Math.sqrt(Math.max(0, 1 - u * u));
      for (let i = 0; i < 2; i++)
        v = y - 55 * Math.sqrt(Math.max(0, profile(v) ** 2 - u * u));
      const p = profile(v),
        a = u / p;
      if (Math.abs(a) >= 1 || v < 55 || v > 2186) continue;
      const phi = Math.asin(a),
        z = Math.cos(phi);
      const k = (y * width + x) * 4;
      const j = (Math.floor(v) * tx + Math.round(tx / 2 + phi * R)) * 3;
      const neck = (profile(v + 1) - profile(v - 1)) * R * 0.5;
      const light =
        0.61 +
        0.415 * z -
        0.11 * a -
        0.106 * gauss((a - 0.63) * 7) +
        neck * 0.36 -
        0.215 * gauss((v - 87) / 14) -
        0.18 * gauss((v - 2179) / 12);
      const reflection =
        0.38 * gauss((a + 0.68) * 7) +
        0.15 * gauss((a + 0.72) * 23) +
        0.14 * gauss((a - 0.84) * 13) +
        0.25 * gauss((a - 0.95) * 47) +
        0.11 * gauss((a + 0.96) * 37) +
        0.053 * gauss((a + 0.24) * 5) +
        0.34 * gauss((v - 141) / 34) * gauss((a + 0.47) * 2) +
        0.34 * gauss((v - 2135) / 9) * gauss((a - 0.61) * 5);
      const grain = (rand() - 0.5) * 9;
      for (let c = 0; c < 3; c++) {
        const val = label[j + c] * light;
        rgba[k + c] = Math.min(255, Math.max(0, val + (255 - val) * reflection + grain));
      }
      rgba[k + 3] = 255;
    }
  }
  const gradient = [
    "#34343a",
    "#f4f7ff",
    "#8a8986",
    "#fff",
    "#bebfc6",
    "#52565b",
    "#babdc3",
    "#24272d",
    "#959a9a",
    "#fff",
    "#303137"
  ]
    .map((color, i) => `<stop offset="${i / 10}" stop-color="${color}"/>`)
    .join("");
  let dew = "";
  for (let n = 0; n < 740; n++) {
    const x = rand() * 878 + 10,
      y = rand() * 1840 + 245,
      r = 1.8 + 12 * rand() ** 5;
    if (
      (x > 84 && x < 816 && y > 455 && y < 1365) ||
      (x > 310 && x < 590 && y > 1410 && y < 1940)
    )
      continue;
    dew += `<g transform="translate(${x},${y}) scale(${r * Math.sqrt(1 - ((x - cx) / R) ** 2)},${r * 1.18})"><circle r="1" cy=".16" fill="#000" opacity=".17"/><circle r="1" fill="url(#drop)"/><ellipse cx="-.28" cy="-.54" rx=".31" ry=".16" transform="rotate(-23)" fill="#fff" opacity=".92"/></g>`;
  }
  const metal = layer(`<defs><linearGradient id="metal">${gradient}</linearGradient>
<linearGradient id="drop" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".18" stop-color="#12141e" stop-opacity=".23"/><stop offset=".56" stop-color="#fff" stop-opacity=".03"/><stop offset=".94" stop-color="#fff" stop-opacity=".84"/><stop offset="1" stop-color="#000" stop-opacity=".52"/></linearGradient></defs>
${dew}
<path d="M58 2170 Q65 2199 96 2211 C240 2260 660 2260 804 2211 Q835 2199 842 2170 C754 2239 146 2239 58 2170Z" fill="url(#metal)" stroke="#525560" stroke-width="2"/>
<path d="M69 2189 C185 2257 715 2257 831 2189" fill="none" stroke="white" stroke-width="5"/>
<path d="M49 57V81 C49 158 851 158 851 81V57Z" fill="url(#metal)" stroke="#404146" stroke-width="3"/>
<ellipse cx="450" cy="58" rx="401" ry="57" fill="url(#metal)" stroke="#72787a" stroke-width="2"/>
<ellipse cx="450" cy="58" rx="392" ry="52" fill="none" stroke="#fff" stroke-width="5"/>
<ellipse cx="450" cy="62" rx="377" ry="46" fill="#50545c"/>
<ellipse cx="450" cy="66" rx="365" ry="39" fill="url(#metal)"/>
<ellipse cx="450" cy="66" rx="358" ry="37" fill="#a0a3a4" opacity=".74"/>
<ellipse cx="576" cy="70" rx="121" ry="20" fill="none" stroke="#5b5d5e" stroke-width="6"/>
<ellipse cx="388" cy="60" rx="128" ry="23" fill="url(#metal)" stroke="#45474c" stroke-width="4"/>
<ellipse cx="346" cy="59" rx="53" ry="11" fill="#53555c"/>
<ellipse cx="446" cy="58" rx="24" ry="7" fill="#eee"/>
`);
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .composite([{ input: metal }])
    .png()
    .toBuffer()
    .then((buf) =>
      sharp(buf)
        .resize(440, 1100)
        .webp({ quality: 93 })
        .toFile("public/images/pulse-drip/" + f.key + ".webp")
    );
}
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

  // Keep droplets attached to the print as the can turns. Leave the copy clear.
  let seed = 410733;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let drops = "";
  for (let i = 0; i < 1900; i++) {
    const x = random() * (circumference - 28) + 14,
      y = 245 + random() * 1840,
      r = 1.8 + 12 * random() ** 5;
    const dx = Math.abs(x - 3 * quarter);
    if (
      Math.abs(x - quarter) < 405 ||
      (dx < 445 && y > 455 && y < 1365) ||
      (dx < 155 && y > 1410 && y < 1940)
    )
      continue;
    drops += `<g transform="translate(${x} ${y}) scale(${r} ${1.18 * r})"><use xlink:href="#bead"/></g>`;
  }
  const overlay = layer(
    `<defs>
    <linearGradient id="water" x2=".3" y2="1"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".18" stop-color="#12141e" stop-opacity=".23"/><stop offset=".56" stop-color="#fff" stop-opacity=".03"/><stop offset=".94" stop-color="#fff" stop-opacity=".84"/><stop offset="1" stop-color="#000" stop-opacity=".52"/></linearGradient>
    <g id="bead"><circle r="1" cy=".16" fill="#000" opacity=".17"/><circle r="1" fill="url(#water)"/><ellipse cx="-.28" cy="-.54" rx=".31" ry=".16" transform="rotate(-23)" fill="#fff" opacity=".92"/></g>
    </defs>${back}${drops}`,
    circumference,
    height
  );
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

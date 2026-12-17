// Material maps shared by the offline product shots and the spinning WebGL model.
import sharp from "sharp";

const clamp = (x) => Math.min(1, Math.max(0, x));
const gaussian = (d) => Math.exp(-d * d);
const size = 2048;
const lidSize = 1024;
const neutral = 128;

// R/G describe the slope of the bead. Blue records coverage above neutral
// and the soft contact shadow below it. Neutral pixels leave the print alone.
function condensation(lid = false) {
  const dim = lid ? lidSize : size;
  const data = Buffer.alloc(dim * dim * 3, neutral);
  let seed = lid ? 78482 : 61524;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const beads = [];
  function add(x, y, r) {
    if (lid) {
      if (Math.hypot(x - 512, y - 512) + r > 446) return;
    } else {
      // Leave the copy legible and soften the transition to the wetter edges.
      const dx = Math.abs(x - 1536);
      if (Math.abs(x - 512) < 295 && y > 180 && y < 1840) return;
      if (
        (dx < 285 && y > 409 && y < 1140) ||
        (dx < 112 && y > 250 && y < 400) ||
        (dx < 174 && y > 1150 && y < 1280) ||
        (dx < 110 && y > 1300 && y < 1605) ||
        (dx < 172 && y > 1610 && y < 1788)
      )
        r *= 0.22;
    }
    if (r < 1.35 || x < 2 * r || x > dim - 2 * r) return;
    beads.push({ x, y, r });
  }
  for (let i = 0; i < (lid ? 345 : 2750); i++) {
    const x = rand() * dim,
      y = lid ? rand() * dim : 152 + rand() * 1740;
    const r = 1.4 + (lid ? 21 : 14) * rand() ** 4;
    add(x, y, r);
    if (r > 6) {
      for (let j = 0; j < 4; j++) {
        const a = rand() * 2 * Math.PI,
          d = r * (1.6 + rand() * 4);
        add(x + d * Math.cos(a), y + d * Math.sin(a), r * (0.09 + rand() * 0.27));
      }
    }
  }
  // Separate the larger drops. Small satellite beads cluster around them.
  const occupied = new Uint8Array(dim * dim);
  for (const { x, y, r } of beads.sort((a, b) => b.r - a.r)) {
    if (occupied[Math.round(y) * dim + Math.round(x)]) continue;
    const ry = r * (lid ? 1 : 1.18 + r * 0.012) * (0.91 + 0.17 * rand());
    const lean = (rand() - 0.5) * 0.22,
      pinch = lid ? 0 : 0.025 + r * 0.006;
    const phase = rand() * Math.PI * 2;
    for (let j = Math.floor(y - 2 * ry); j <= y + 2 * ry; j++) {
      const v = (j - y) / ry;
      for (let i = Math.floor(x - 2 * r); i <= x + 2 * r; i++) {
        const u = ((i - x) / r + v * lean) / (1 + pinch * v);
        const d = Math.hypot(u, v) * (1 + 0.034 * Math.sin(3 * Math.atan2(v, u) + phase));
        const k = j * dim + i;
        if (d < 1.95) occupied[k] = 1;
        if (d > 1.7) continue;
        const cover = clamp((1 - d) * r + 0.5);
        const shadow = 0.26 * gaussian((Math.hypot(u - 0.13, v - 0.23) - 0.86) * 3.65);
        if (cover > 0 && data[k * 3 + 2] <= neutral) {
          data[k * 3] = Math.round(
            neutral + 127 * clamp(Math.abs(u)) * Math.sign(u) * cover
          );
          data[k * 3 + 1] = Math.round(
            neutral + 127 * clamp(Math.abs(v)) * Math.sign(v) * cover
          );
          data[k * 3 + 2] = Math.round(neutral + 127 * cover);
        } else if (data[k * 3 + 2] <= neutral) {
          data[k * 3 + 2] = Math.min(data[k * 3 + 2], Math.round(neutral - 127 * shadow));
        }
      }
    }
  }
  return data;
}

// The same lighting calculation is used in the fragment shader. The bright
// crescent is focused light on the far edge, opposite the softbox reflection.
export function water(map, index, across, direction = 1) {
  const amount = (map[index + 2] - neutral) / 127;
  if (amount <= 0) return { light: 1 + amount, shine: 0, shiftX: 0, shiftY: 0 };
  const u = (direction * (map[index] - neutral)) / 127,
    v = (map[index + 1] - neutral) / 127;
  const d = Math.hypot(u, v);
  const edge = gaussian((d - 0.87) * 6);
  const light = 1 - amount * (0.06 + 0.22 * edge + 0.24 * clamp(-v - 0.3 * u));
  const dot = (x, y, w) => gaussian((u - x) * w) * gaussian((v - y) * w);
  const shine =
    amount *
    clamp(
      1.35 * dot(-0.3 - 0.48 * across, -0.46, 4.8) +
        0.72 * dot(0.21, 0.64, 3.3) +
        0.45 * dot(0.56 - 0.37 * across, -0.17, 8) +
        0.32 * edge * clamp(v + 0.4 * u)
    );
  return { light, shine, shiftX: -u * 3, shiftY: -v * 3 };
}

const svg = (body) =>
  Buffer.from(
    `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
  );
const tab =
  "M160 358 Q176 288 270 282 L532 288 Q647 290 667 382 L674 633 Q676 730 574 737 L265 743 Q160 737 150 641 Z M217 499 C217 340 441 326 446 505 C453 680 204 683 217 499 Z M456 434 Q458 410 490 410 H572 Q600 410 604 447 V585 Q600 617 569 618 H482 Q454 615 454 586 Z";
const score =
  "M596 309 C713 215 889 300 893 509 C896 715 712 825 596 712 Q549 678 551 512 Q550 357 596 309Z";

function lidArt() {
  const base = svg(`
    <defs>
      <linearGradient id="alloy" x2=".92" y2=".38">
        <stop stop-color="#61667a"/><stop offset=".22" stop-color="#d1d9e8"/><stop offset=".39" stop-color="#959db4"/><stop offset=".52" stop-color="#f4f8ff"/><stop offset=".75" stop-color="#a3abc1"/><stop offset="1" stop-color="#e1e8f4"/>
      </linearGradient>
      <linearGradient id="stamp" x2=".2" y2="1"><stop stop-color="#33384f"/><stop offset=".34" stop-color="#838ba0"/><stop offset=".74" stop-color="#eceffa"/><stop offset="1" stop-color="#fff"/></linearGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#alloy)"/>
    <g fill="none">
      <circle cx="512" cy="512" r="495" stroke="#363d4e" stroke-width="42"/>
      <circle cx="512" cy="512" r="469" stroke="url(#stamp)" stroke-width="20"/>
      <circle cx="512" cy="512" r="453" stroke="#f9faff" stroke-width="7"/>
      <circle cx="512" cy="512" r="444" stroke="#667085" stroke-width="4"/>
      <path d="${score}" stroke="url(#stamp)" stroke-width="38"/>
      <path d="${score}" stroke="#39435d" stroke-width="8"/>
      <path d="${score}" transform="translate(58 41) scale(.92)" stroke="url(#stamp)" stroke-width="11"/>
      <path d="M561 237 Q492 189 285 235 M561 786 Q492 845 285 789" stroke="url(#stamp)" stroke-width="18" stroke-linecap="round"/>
      <path d="M159 386 Q100 510 160 645" stroke="url(#stamp)" stroke-width="24"/>
    </g>
    <path d="${tab}" fill-rule="evenodd" transform="translate(6 19)" fill="#131937" opacity=".52"/>
    <path d="${tab}" fill-rule="evenodd" transform="translate(9 31)" fill="#1c2852" opacity=".22"/>
  `);
  const pull = svg(`
    <defs>
      <linearGradient id="blue" x2=".7" y2=".83">
        <stop stop-color="#081345"/><stop offset=".16" stop-color="#164ced"/><stop offset=".29" stop-color="#07248a"/><stop offset=".38" stop-color="#428cff"/><stop offset=".53" stop-color="#041155"/><stop offset=".84" stop-color="#003be9"/><stop offset="1" stop-color="#051348"/>
      </linearGradient>
      <linearGradient id="edge" x2=".14" y2="1">
        <stop stop-color="#95c5ff"/><stop offset=".16" stop-color="#012cc7"/><stop offset=".43" stop-color="#030947"/><stop offset=".7" stop-color="#2f84ff"/><stop offset=".86" stop-color="#071caa"/><stop offset="1" stop-color="#030831"/>
      </linearGradient>
      <radialGradient id="rivet" cx=".37" cy=".27" r=".75"><stop stop-color="#fff"/><stop offset=".6" stop-color="#bac3d7"/><stop offset=".83" stop-color="#70758c"/><stop offset=".96" stop-color="#e9f2ff"/><stop offset="1" stop-color="#434759"/></radialGradient>
    </defs>
    <path d="${tab}" fill-rule="evenodd" fill="url(#blue)" stroke="#000a45" stroke-width="25"/>
    <path d="${tab}" fill="none" stroke="url(#edge)" stroke-width="16"/>
    <path d="${tab}" fill="none" stroke="#c2edff" stroke-width="3" opacity=".73"/>
    <path d="M475 598 V490 Q506 441 559 484 L579 592 Z" fill="url(#blue)" stroke="#001649" stroke-width="6"/>
    <path d="M200 352 Q259 295 535 320 M216 687 Q308 733 566 696 M647 433 L649 587" stroke="#8dcaff" stroke-width="6" stroke-linecap="round" fill="none"/>
    <circle cx="521" cy="520" r="55" fill="#00052a"/>
    <circle cx="521" cy="513" r="48" fill="url(#rivet)" stroke="#f4f5ff" stroke-width="4"/>
  `);
  return [base, pull];
}

export async function materials() {
  const dew = condensation();
  // Small quantization steps keep the shared slope map compact and neutral exact.
  for (let i = 0; i < dew.length; i++) dew[i] = Math.min(255, Math.round(dew[i] / 8) * 8);
  await sharp(dew, { raw: { width: size, height: size, channels: 3 } })
    .webp({ lossless: true })
    .toFile("public/images/pulse-drip/dew.webp");
  const beads = condensation(true);
  const layers = [];
  let seed = 342;
  for (const svg of lidArt()) {
    const pixels = await sharp(svg).ensureAlpha().raw().toBuffer();
    for (let i = 0; i < lidSize * lidSize; i++) {
      if (!pixels[i * 4 + 3]) continue;
      seed = (seed * 16807) % 2147483647;
      const grain =
        (seed / 2147483647 - 0.5) * 22 + 3 * Math.sin(2.4 * Math.floor(i / lidSize));
      const { light, shine } = water(beads, 3 * i, 0);
      for (let c = 0; c < 3; c++) {
        const v = (pixels[4 * i + c] + grain) * light;
        pixels[4 * i + c] = Math.round(255 * clamp((v + (255 - v) * shine) / 255));
      }
    }
    layers.push(pixels);
  }
  const raw = { width: lidSize, height: 2 * lidSize, channels: 4 };
  await sharp(Buffer.concat(layers), { raw })
    .resize(512, 1024)
    .webp({ quality: 90 })
    .toFile("public/images/pulse-drip/lid.webp");
  return { dew, layers };
}

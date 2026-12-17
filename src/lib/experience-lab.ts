import {
  textSize,
  backgrounds,
  buttons,
  copyFields,
  goals,
  layouts,
  layers,
  paintNames,
  paintNumbers,
  masks,
  motions,
  pages,
  palettes,
  photos,
  presets,
  shapes,
  typefaces
} from "@/config/experience-lab";
import type { CopyField, Direction, Scene, Layer, Paint } from "@/types/experience-lab";

const choices = {
  layout: layouts,
  photo: photos,
  palette: palettes,
  font: typefaces,
  shape: shapes,
  mask: masks,
  background: backgrounds,
  button: buttons,
  motion: motions,
  goal: goals
};
export const fields = Object.keys(copyFields) as CopyField[];

export function directionFor(scene: Scene): Direction {
  const {
    layout,
    photo,
    palette,
    font,
    shape,
    goal,
    brand,
    headline,
    body,
    action,
    detail
  } = presets[scene];
  return {
    pages: presets[scene].pages,
    sizes: { desktop: {}, phone: {} },
    positions: { desktop: {}, phone: {} },
    paint: {},
    scene,
    layout,
    photo,
    palette,
    font,
    shape,
    goal,
    brand,
    headline,
    body,
    action,
    detail,
    accent: "",
    base: "",
    mask: scene === "cafe" ? "arch" : "full",
    motion: "calm",
    button: "arrow",
    background: "plain"
  };
}

// Compact UTF-8 keeps the complete brief within the account redirect limit, even for non-Latin copy.
function encodeCopy(words: string[]) {
  return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(words))))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

const devices = ["desktop", "phone"] as const;
const hexKeys = Object.keys(paintNames) as (keyof typeof paintNames)[];
const numericKeys = Object.keys(paintNumbers) as (keyof typeof paintNumbers)[];
const layerKeys = Object.keys(layers) as Layer[];

function saveStyles(d: Direction, params: URLSearchParams) {
  for (const device of devices) {
    const entries = Object.entries(d.positions[device]).map(
      ([name, point]) => name + "." + point.x + "." + point.y
    );
    if (entries.length) params.set(device, entries.join("~"));
  }
  // Stable slots keep two full sets of sizes compact in account redirects.
  const sizes = devices.flatMap((device) =>
    layerKeys.map((key) => d.sizes[device][key] ?? 100)
  );
  if (sizes.some((value) => value !== 100)) params.set("sizes", sizes.join("."));
  const paint = [...hexKeys, ...numericKeys]
    .filter((key) => d.paint[key] !== undefined)
    .map((key) => key + "." + String(d.paint[key]).replace("#", ""));
  if (paint.length) params.set("paint", paint.join("~"));
}

function restoreStyles(d: Direction, params: Pick<URLSearchParams, "get">) {
  for (const device of devices) {
    for (const token of params.get(device)?.split("~", layerKeys.length) ?? []) {
      const match = /^([a-z]+)\.(\d{1,4})\.(\d{1,4})$/.exec(token);
      if (!match || !Object.hasOwn(layers, match[1])) continue;
      const x = Number(match[2]),
        y = Number(match[3]);
      if (x <= 1000 && y <= 1000) d.positions[device][match[1] as Layer] = { x, y };
    }
  }
  const sizes = params.get("sizes")?.split(".", layerKeys.length * devices.length);
  if (sizes)
    devices.forEach((device, i) =>
      layerKeys.forEach((key, j) => {
        const raw = sizes[i * layerKeys.length + j];
        const value = Number(raw);
        if (
          /^\d{2,3}$/.test(raw) &&
          value !== 100 &&
          value >= textSize.min &&
          value <= textSize.max
        )
          d.sizes[device][key] = value;
      })
    );
  const values = new Map(
    (params.get("paint") ?? "")
      .split("~", hexKeys.length + numericKeys.length)
      .map((entry) => {
        const [key, value] = entry.split(".");
        return [key, value] as const;
      })
  );
  for (const key of hexKeys) {
    const value = values.get(key);
    if (value && /^[0-9a-f]{6}$/i.test(value)) d.paint[key] = "#" + value;
  }
  for (const key of numericKeys) {
    const value = values.get(key);
    if (value && /^\d{1,3}$/.test(value) && Number(value) <= paintNumbers[key][1])
      d.paint[key] = Number(value);
  }
}

export function patchPaint(paint: Paint, changes: Paint): Paint {
  return Object.fromEntries(
    Object.entries({ ...paint, ...changes }).filter(([, value]) => value !== undefined)
  );
}

export function directionParams(d: Direction) {
  const params = new URLSearchParams({ scene: d.scene });
  for (const key of Object.keys(choices) as (keyof typeof choices)[])
    params.set(key, d[key]);
  params.set("pages", d.pages.join(","));
  if (d.base) params.set("base", d.base);
  if (d.accent) params.set("accent", d.accent);
  const words = fields.map((key) => d[key]);
  if (fields.some((key) => d[key] !== presets[d.scene][key]))
    params.set("copy", encodeCopy(words));
  saveStyles(d, params);
  return params;
}

export function readDirection(params: Pick<URLSearchParams, "get">): Direction | null {
  const id = params.get("scene");
  if (!id || !Object.hasOwn(presets, id)) return null;
  const d = directionFor(id as Scene);
  for (const [key, options] of Object.entries(choices)) {
    const value = params.get(key);
    if (value && Object.hasOwn(options, value)) Object.assign(d, { [key]: value });
  }
  const sections = params.get("pages");
  if (sections !== null)
    d.pages = [
      ...new Set(
        sections
          .split(",")
          .filter((key): key is keyof typeof pages => Object.hasOwn(pages, key))
      )
    ].slice(0, 6);
  for (const key of ["accent", "base"] as const) {
    const value = params.get(key);
    if (value && /^#[a-f0-9]{6}$/i.test(value)) d[key] = value;
  }
  const copy = params.get("copy");
  if (copy && copy.length <= 1050) {
    try {
      const bytes = Uint8Array.from(
        atob(copy.replaceAll("-", "+").replaceAll("_", "/")),
        (c) => c.charCodeAt(0)
      );
      const words: unknown = JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(bytes)
      );
      if (Array.isArray(words))
        fields.forEach((key, i) => {
          const word = words[i];
          if (typeof word === "string" && word.length <= copyFields[key].max)
            d[key] = word.replace(/\p{Cc}/gu, " ");
        });
    } catch {
      // A truncated link can still restore the visual settings.
    }
  }
  restoreStyles(d, params);
  return d;
}

export function contrast(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? "#070809" : "#ffffff";
}

export function colorsFor(d: Direction) {
  const preset = palettes[d.palette];
  return {
    ...preset,
    surface: d.base || preset.surface,
    ink: d.base ? contrast(d.base) : preset.ink,
    accent: d.accent || preset.accent
  };
}

export function describeDirection(d: Direction) {
  const p = colorsFor(d);
  return [
    `Direction: ${presets[d.scene].label} · ${layouts[d.layout]}`,
    `Goal: ${goals[d.goal]}`,
    `Pages: ${["Home", ...d.pages.map((key) => pages[key])].join(", ")}`,
    `Palette: ${p.label} · base ${p.surface}, text ${p.ink}, accent ${p.accent}`,
    ...hexKeys.filter((k) => d.paint[k]).map((k) => `${paintNames[k]}: ${d.paint[k]}`),
    ...numericKeys
      .filter((k) => d.paint[k] !== undefined)
      .map(
        (k) =>
          `${paintNumbers[k][0]}: ${d.paint[k]}${paintNumbers[k][1] === 360 ? "°" : "%"}`
      ),
    ...devices.flatMap((device) =>
      layerKeys
        .filter((key) => d.sizes[device][key])
        .map(
          (key) =>
            `${device === "phone" ? "Phone" : "Desktop"} · ${layers[key]} size: ${d.sizes[device][key]}%`
        )
    ),
    ...devices.flatMap((device) =>
      layerKeys
        .filter((k) => d.positions[device][k])
        .map((k) => {
          const { x, y } = d.positions[device][k]!;
          return `${device === "phone" ? "Phone" : "Desktop"} · ${layers[k]} center: ${x / 10}% across, ${y / 10}% down`;
        })
    ),
    `Type: ${typefaces[d.font]}`,
    `Photo: ${photos[d.photo]} · ${masks[d.mask]} frame`,
    `Button: ${shapes[d.shape]} · ${buttons[d.button]}`,
    `Background: ${backgrounds[d.background]} · Motion: ${motions[d.motion]}`,
    ...fields.map((key) => `${copyFields[key].label}: ${d[key] || presets[d.scene][key]}`)
  ].join("\n");
}

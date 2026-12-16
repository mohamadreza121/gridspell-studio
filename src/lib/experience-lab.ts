import {
  backgrounds,
  buttons,
  copyFields,
  goals,
  layouts,
  masks,
  motions,
  pages,
  palettes,
  photos,
  presets,
  shapes,
  typefaces
} from "@/config/experience-lab";
import type { CopyField, Direction, Scene } from "@/types/experience-lab";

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
    `Type: ${typefaces[d.font]}`,
    `Photo: ${photos[d.photo]} · ${masks[d.mask]} frame`,
    `Button: ${shapes[d.shape]} · ${buttons[d.button]}`,
    `Background: ${backgrounds[d.background]} · Motion: ${motions[d.motion]}`,
    ...fields.map((key) => `${copyFields[key].label}: ${d[key] || presets[d.scene][key]}`)
  ].join("\n");
}
